"""Build the Miami V2 playable terrain raster from Miami-Dade's public DEM."""

from __future__ import annotations

import json
import math
import urllib.parse
import urllib.request
from collections import deque
from pathlib import Path
from tempfile import NamedTemporaryFile

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "miami-dem-2021.png"
PART_SIZE = 49_152
SERVICE = (
    "https://imageserverintra.miamidade.gov/ArcGIS/rest/services/DEMs/"
    "2021_5ft_DEM/ImageServer/exportImage"
)
WATER_SERVICE = (
    "https://services1.arcgis.com/nvgO38kfurKbA7B9/arcgis/rest/services/"
    "Energov_ViewTEST/FeatureServer/13/query"
)

# The source covers approximately 1.75x the former playable world footprint.
REQUESTED_BBOX = "-80.2866666667,25.705,-80.1266666667,25.835"
SOURCE_SIZE = "1840,1495"
WORLD = {"xmin": -4600.0, "xmax": 4600.0, "zmin": -4100.0, "zmax": 4100.0}
GRID_W, GRID_H = 921, 821  # one sample per 10 m of game terrain
HEIGHT_MIN_M, HEIGHT_MAX_M = -6.0, 28.0
GAP_CAP_M = 127


def fetch_source() -> tuple[np.ndarray, dict]:
    params = urllib.parse.urlencode(
        {
            "bbox": REQUESTED_BBOX,
            "bboxSR": "4326",
            "imageSR": "4326",
            "size": SOURCE_SIZE,
            "format": "tiff",
            "pixelType": "F32",
            "interpolation": "RSP_BilinearInterpolation",
            "f": "json",
        }
    )
    with urllib.request.urlopen(f"{SERVICE}?{params}", timeout=60) as response:
        metadata = json.load(response)
    with urllib.request.urlopen(metadata["href"], timeout=90) as response:
        raster_bytes = response.read()
    with NamedTemporaryFile(suffix=".tif", delete=False) as source_file:
        source_file.write(raster_bytes)
        source_path = Path(source_file.name)
    try:
        with Image.open(source_path) as image:
            raster = np.asarray(image, dtype=np.float32)
    finally:
        source_path.unlink(missing_ok=True)
    if raster.shape != (metadata["height"], metadata["width"]):
        raise RuntimeError("The DEM image size does not match its service metadata.")
    return raster, metadata


def fetch_water_features(extent: dict) -> list[dict]:
    params = urllib.parse.urlencode(
        {
            "where": "WATER='1'",
            "geometry": f"{extent['xmin']},{extent['ymin']},{extent['xmax']},{extent['ymax']}",
            "geometryType": "esriGeometryEnvelope",
            "inSR": "4326",
            "outSR": "4326",
            "outFields": "NAME,TYPE,WATER",
            "returnGeometry": "true",
            "resultRecordCount": "1000",
            "f": "geojson",
        }
    )
    with urllib.request.urlopen(f"{WATER_SERVICE}?{params}", timeout=60) as response:
        result = json.load(response)
    if result.get("error"):
        raise RuntimeError(f"County water-data query failed: {result['error']}")
    if result.get("exceededTransferLimit"):
        raise RuntimeError("County water-data response exceeded its record limit.")
    return result.get("features", [])


def rasterize_water(features: list[dict], extent: dict) -> np.ndarray:
    image = Image.new("L", (GRID_W, GRID_H), 0)
    draw = ImageDraw.Draw(image)

    def pixel(point: list[float]) -> tuple[float, float]:
        lon, lat = point[:2]
        x = (lon - extent["xmin"]) / (extent["xmax"] - extent["xmin"]) * (GRID_W - 1)
        y = (extent["ymax"] - lat) / (extent["ymax"] - extent["ymin"]) * (GRID_H - 1)
        return x, y

    def polygon(rings: list[list[list[float]]]) -> None:
        if not rings:
            return
        draw.polygon([pixel(q) for q in rings[0]], fill=255)
        for hole in rings[1:]:
            draw.polygon([pixel(q) for q in hole], fill=0)

    for feature in features:
        geometry = feature.get("geometry") or {}
        coordinates = geometry.get("coordinates") or []
        if geometry.get("type") == "Polygon":
            polygon(coordinates)
        elif geometry.get("type") == "MultiPolygon":
            for rings in coordinates:
                polygon(rings)
    return np.asarray(image, dtype=np.uint8) > 0


def sample_to_world_grid(raster: np.ndarray, extent: dict) -> tuple[np.ndarray, np.ndarray]:
    valid_source = np.isfinite(raster) & (raster > -1000)
    h, w = raster.shape
    xs = np.linspace(WORLD["xmin"], WORLD["xmax"], GRID_W, dtype=np.float64)
    zs = np.linspace(WORLD["zmin"], WORLD["zmax"], GRID_H, dtype=np.float64)
    lon = extent["xmin"] + (xs - WORLD["xmin"]) / (WORLD["xmax"] - WORLD["xmin"]) * (extent["xmax"] - extent["xmin"])
    lat = extent["ymax"] - (zs - WORLD["zmin"]) / (WORLD["zmax"] - WORLD["zmin"]) * (extent["ymax"] - extent["ymin"])
    sx = np.broadcast_to((lon - extent["xmin"]) / (extent["xmax"] - extent["xmin"]) * w - 0.5, (GRID_H, GRID_W))
    sy = np.broadcast_to(((extent["ymax"] - lat) / (extent["ymax"] - extent["ymin"]) * h - 0.5)[:, None], (GRID_H, GRID_W))
    nearest_x = np.clip(np.rint(sx).astype(np.int32), 0, w - 1)
    nearest_y = np.clip(np.rint(sy).astype(np.int32), 0, h - 1)
    land = valid_source[nearest_y, nearest_x].copy()

    x0 = np.clip(np.floor(sx).astype(np.int32), 0, w - 1)
    y0 = np.clip(np.floor(sy).astype(np.int32), 0, h - 1)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    fx = np.clip(sx - np.floor(sx), 0, 1)
    fy = np.clip(sy - np.floor(sy), 0, 1)
    values = np.zeros((GRID_H, GRID_W), dtype=np.float64)
    weights = np.zeros_like(values)
    for xx, yy, weight in (
        (x0, y0, (1 - fx) * (1 - fy)),
        (x1, y0, fx * (1 - fy)),
        (x0, y1, (1 - fx) * fy),
        (x1, y1, fx * fy),
    ):
        ok = valid_source[yy, xx]
        values[ok] += raster[yy[ok], xx[ok]] * weight[ok]
        weights[ok] += weight[ok]
    height_m = np.full((GRID_H, GRID_W), np.nan, dtype=np.float32)
    sampled = land & (weights > 0)
    height_m[sampled] = (values[sampled] / weights[sampled] * 0.3048).astype(np.float32)
    return height_m, land


def fill_small_data_voids(height_m: np.ndarray, land: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Fill land-mask gaps in the DEM from their nearest measured ground sample."""
    h, w = land.shape
    missing_land = land & ~np.isfinite(height_m)
    filled_count = int(missing_land.sum())
    if not filled_count:
        return height_m, land
    valid = land & np.isfinite(height_m)
    queue = np.empty(h * w, dtype=np.int32)
    ys, xs = np.nonzero(valid)
    head, tail = 0, len(ys)
    queue[:tail] = ys * w + xs
    seen = valid.copy()
    while head < tail:
        index = int(queue[head])
        head += 1
        y, x = divmod(index, w)
        source_height = height_m[y, x]
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if not (dy or dx):
                    continue
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and land[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = 1
                    height_m[ny, nx] = source_height
                    queue[tail] = ny * w + nx
                    tail += 1
    return height_m, land


def signed_shore_distance(land: np.ndarray) -> np.ndarray:
    """Approximate a signed Euclidean shore distance with a two-pass chamfer grid."""
    h, w = land.shape
    inf = 1_000_000.0
    distance = np.full((h, w), inf, dtype=np.float32)
    for y in range(h):
        for x in range(w):
            here = land[y, x]
            if (
                (y > 0 and land[y - 1, x] != here)
                or (y < h - 1 and land[y + 1, x] != here)
                or (x > 0 and land[y, x - 1] != here)
                or (x < w - 1 and land[y, x + 1] != here)
            ):
                distance[y, x] = 0
    diag = 10.0 * math.sqrt(2.0)
    for y in range(h):
        for x in range(w):
            best = distance[y, x]
            for dy, dx, cost in ((0, -1, 10.0), (-1, 0, 10.0), (-1, -1, diag), (-1, 1, diag)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and land[ny, nx] == land[y, x]:
                    best = min(best, distance[ny, nx] + cost)
            distance[y, x] = best
    for y in range(h - 1, -1, -1):
        for x in range(w - 1, -1, -1):
            best = distance[y, x]
            for dy, dx, cost in ((0, 1, 10.0), (1, 0, 10.0), (1, 1, diag), (1, -1, diag)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and land[ny, nx] == land[y, x]:
                    best = min(best, distance[ny, nx] + cost)
            distance[y, x] = best
    magnitude = np.minimum(np.rint(distance), GAP_CAP_M).astype(np.uint8)
    return magnitude | (land.astype(np.uint8) << 7)


def main() -> None:
    raster, metadata = fetch_source()
    extent = metadata["extent"]
    height_m, source_valid = sample_to_world_grid(raster, extent)
    features = fetch_water_features(extent)
    water = rasterize_water(features, extent)
    # The open ocean may extend past county water polygons; only DEM NoData connected
    # to the east edge is added as open water. Interior DEM gaps remain land.
    missing = ~source_valid
    ocean = np.zeros_like(water)
    queue = deque((y, GRID_W - 1) for y in range(GRID_H) if missing[y, GRID_W - 1])
    for y, x in queue:
        ocean[y, x] = 1
    while queue:
        y, x = queue.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = y + dy, x + dx
                if 0 <= ny < GRID_H and 0 <= nx < GRID_W and missing[ny, nx] and not ocean[ny, nx]:
                    ocean[ny, nx] = 1
                    queue.append((ny, nx))
    water |= ocean
    land = ~water
    height_m, land = fill_small_data_voids(height_m, land)
    shore = signed_shore_distance(land)
    safe_height = np.where(np.isfinite(height_m), height_m, HEIGHT_MIN_M)
    enc_h = np.clip(np.rint((safe_height - HEIGHT_MIN_M) / (HEIGHT_MAX_M - HEIGHT_MIN_M) * 65535), 0, 65535).astype(np.uint16)
    rgba = np.empty((GRID_H, GRID_W, 4), dtype=np.uint8)
    rgba[:, :, 0] = (enc_h >> 8).astype(np.uint8)
    rgba[:, :, 1] = (enc_h & 255).astype(np.uint8)
    rgba[:, :, 2] = shore
    rgba[:, :, 3] = 255  # opaque: alpha remains available to browsers without premultiplication loss
    Image.fromarray(rgba, mode="RGBA").save(OUTPUT, optimize=True)
    payload = OUTPUT.read_bytes()
    runtime = ROOT / "runtime"
    runtime.mkdir(exist_ok=True)
    parts = [payload[i:i + PART_SIZE] for i in range(0, len(payload), PART_SIZE)]
    for i, part in enumerate(parts):
        (runtime / f"miami-dem-2021.part-{i:02}.bin").write_bytes(part)
    OUTPUT.unlink()
    print(
        json.dumps(
            {
                "output": "runtime/miami-dem-2021.part-*.bin",
                "parts": len(parts),
                "bytes": len(payload),
                "grid": [GRID_W, GRID_H],
                "sourcePixels": [metadata["width"], metadata["height"]],
                "sourceExtent": extent,
                "countyWaterFeatures": len(features),
                "landNoDataFilled": int((land & ~source_valid).sum()),
                "landPercent": round(float(land.mean() * 100), 2),
                "elevationMeters": [round(float(np.nanmin(height_m)), 2), round(float(np.nanmax(height_m)), 2)],
            },
            separators=(",", ":"),
        )
    )


if __name__ == "__main__":
    main()
