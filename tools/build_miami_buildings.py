"""Pack Miami-Dade's public 2D building footprints for the rebuilt world."""

from __future__ import annotations

import concurrent.futures
import gzip
import json
import math
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "miami-world"
SERVICE = "https://services.arcgis.com/8Pc9XBTAsYuxx9Ny/arcgis/rest/services/BuildingFootprint2D_gdb/FeatureServer/0/query"
WEST, EAST, SOUTH, NORTH = -80.2866666667, -80.1266666667, 25.705, 25.835
PAGE = 2000
PART_SIZE = 48_000


def request(params: dict) -> dict:
    url = SERVICE + "?" + urllib.parse.urlencode(params)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=75) as response:
                data = json.load(response)
            if data.get("error"):
                raise RuntimeError(data["error"])
            return data
        except Exception:
            if attempt == 2:
                raise
    raise AssertionError


def fetch_page(offset: int) -> tuple[int, list[dict]]:
    data = request({
        "where": "1=1",
        "geometry": f"{WEST},{SOUTH},{EAST},{NORTH}",
        "geometryType": "esriGeometryEnvelope",
        "inSR": "4326", "outSR": "4326",
        "outFields": "OBJECTID,HEIGHT,TYPE",
        "orderByFields": "OBJECTID ASC",
        "resultOffset": str(offset), "resultRecordCount": str(PAGE),
        "f": "geojson",
    })
    return offset, data.get("features", [])


def world(point: list[float]) -> tuple[int, int]:
    lon, lat = point[:2]
    return round(-4600 + (lon - WEST) / (EAST - WEST) * 9200), round(-4100 + (NORTH - lat) / (NORTH - SOUTH) * 8200)


def ring_of(feature: dict) -> list[list[float]]:
    shape = feature.get("geometry") or {}
    if shape.get("type") == "Polygon":
        return shape.get("coordinates", [[]])[0]
    if shape.get("type") == "MultiPolygon":
        return shape.get("coordinates", [[[]]])[0][0]
    return []


def simplify(points: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if points and points[0] == points[-1]:
        points.pop()
    dedup = []
    for point in points:
        if not dedup or point != dedup[-1]:
            dedup.append(point)
    if len(dedup) <= 4:
        return dedup
    result = []
    for i, point in enumerate(dedup):
        a, b = dedup[i - 1], dedup[(i + 1) % len(dedup)]
        cross = abs((point[0] - a[0]) * (b[1] - a[1]) - (point[1] - a[1]) * (b[0] - a[0]))
        if cross >= max(2, math.hypot(b[0] - a[0], b[1] - a[1]) * .7):
            result.append(point)
    if len(result) > 24:
        result = result[::math.ceil(len(result) / 24)]
    return result


def main() -> None:
    count = request({
        "where": "1=1", "geometry": f"{WEST},{SOUTH},{EAST},{NORTH}",
        "geometryType": "esriGeometryEnvelope", "inSR": "4326",
        "returnCountOnly": "true", "f": "json",
    })["count"]
    offsets = list(range(0, count, PAGE))
    output: list[list] = []
    finished = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for _, features in pool.map(fetch_page, offsets):
            finished += len(features)
            for feature in features:
                ring = simplify([world(point) for point in ring_of(feature)])
                if len(ring) < 3:
                    continue
                xs = [point[0] for point in ring]; zs = [point[1] for point in ring]
                cx, cz = sum(xs) / len(xs), sum(zs) / len(zs)
                if not (-4600 <= cx <= 4600 and -4100 <= cz <= 4100):
                    continue
                if max(xs) - min(xs) < 3 or max(zs) - min(zs) < 3:
                    continue
                prop = feature.get("properties") or {}
                height = prop.get("HEIGHT")
                height = round(float(height) * .3048, 1) if isinstance(height, (float, int)) and height > 0 else 0
                output.append([round(cx), round(cz), height, 1 if prop.get("TYPE") == "L" else 0, [v for point in ring for v in point]])
            if finished % 10000 < PAGE:
                print(f"Fetched {finished}/{count} footprints", flush=True)
    compressed = gzip.compress(json.dumps(output, separators=(",", ":")).encode(), compresslevel=9, mtime=0)
    OUT.mkdir(exist_ok=True)
    parts = [compressed[i:i + PART_SIZE] for i in range(0, len(compressed), PART_SIZE)]
    for i, part in enumerate(parts):
        (OUT / f"buildings-{i:02}.bin").write_bytes(part)
    (OUT / "buildings-meta.json").write_text(json.dumps({
        "source": "Miami-Dade County BuildingFootprint2D",
        "sourceUrl": SERVICE.rsplit("/query", 1)[0],
        "features": len(output), "parts": len(parts), "extent": [WEST,SOUTH,EAST,NORTH],
    }, separators=(",", ":")), encoding="utf-8")
    print(json.dumps({"features": len(output), "parts": len(parts), "compressedBytes": len(compressed)}))


if __name__ == "__main__":
    main()
