"""Build a compact, georeferenced Miami street layer from Miami-Dade GIS.

The source is the county's public GeoStreets layer. Coordinates use exactly the
same geographic extent and game-space transform as build_miami_terrain.py.
Expressways and ramps are excluded while ordinary surface streets and causeways
remain. The result is split into small files for the site's deployment workflow.
"""

from __future__ import annotations

import gzip
import json
import math
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "miami-world"
SERVICE = "https://gisweb.miamidade.gov/arcgis/rest/services/MD_LandInformation/MapServer/73/query"
WEST, EAST, SOUTH, NORTH = -80.2866666667, -80.1266666667, 25.705, 25.835
XMIN, XMAX, ZMIN, ZMAX = -4600, 4600, -4100, 4100
PART_SIZE = 48_000
BLOCKED = ("RAMP", "EXPY", "EXPRESSWAY", "TURNPIKE", "TOLL", "I 95", "I-95", "SR 836", "SR 112", "SR 878", "SR 874")


def get_page(offset: int, limit: int = 500) -> dict:
    params = {
        "where": "1=1",
        "geometry": f"{WEST},{SOUTH},{EAST},{NORTH}",
        "geometryType": "esriGeometryEnvelope",
        "inSR": "4326",
        "outSR": "4326",
        "spatialRel": "esriSpatialRelIntersects",
        "outFields": "OBJECTID,ST_NAME,ST_TYPE,PRE_DIR,SUF_DIR",
        "orderByFields": "OBJECTID ASC",
        "resultOffset": str(offset),
        "resultRecordCount": str(limit),
        "f": "geojson",
    }
    url = SERVICE + "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=60) as response:
        result = json.load(response)
    if result.get("error"):
        raise RuntimeError(result["error"])
    return result


def world(point: list[float]) -> tuple[int, int]:
    lon, lat = point[:2]
    return round(XMIN + (lon - WEST) / (EAST - WEST) * (XMAX - XMIN)), round(ZMIN + (NORTH - lat) / (NORTH - SOUTH) * (ZMAX - ZMIN))


def clip(a: tuple[int, int], b: tuple[int, int]) -> tuple[tuple[int, int], tuple[int, int]] | None:
    # Liang-Barsky line clipping keeps geometry inside the measured terrain.
    dx, dz = b[0] - a[0], b[1] - a[1]
    p = (-dx, dx, -dz, dz)
    q = (a[0] - XMIN, XMAX - a[0], a[1] - ZMIN, ZMAX - a[1])
    low, high = 0.0, 1.0
    for pi, qi in zip(p, q):
        if pi == 0:
            if qi < 0:
                return None
        else:
            r = qi / pi
            if pi < 0:
                low = max(low, r)
            else:
                high = min(high, r)
            if low > high:
                return None
    start = (round(a[0] + dx * low), round(a[1] + dz * low))
    end = (round(a[0] + dx * high), round(a[1] + dz * high))
    return (start, end) if start != end else None


def linestrings(geometry: dict) -> list[list[list[float]]]:
    if geometry.get("type") == "LineString":
        return [geometry["coordinates"]]
    if geometry.get("type") == "MultiLineString":
        return geometry["coordinates"]
    return []


def street_name(properties: dict) -> str:
    values = (properties.get("PRE_DIR"), properties.get("ST_NAME"), properties.get("ST_TYPE"), properties.get("SUF_DIR"))
    return " ".join(str(value).strip() for value in values if value and str(value).strip()).upper()


def main() -> None:
    names = [""]
    name_ids = {"": 0}
    streets: list[list] = []
    seen_ids = set()
    stats = Counter()
    offset = 0
    while True:
        page = get_page(offset)
        features = page.get("features", [])
        if not features:
            break
        for feature in features:
            properties = feature.get("properties") or {}
            oid = properties.get("OBJECTID")
            if oid in seen_ids:
                continue
            seen_ids.add(oid)
            name = street_name(properties)
            if any(token in name for token in BLOCKED):
                stats["excluded_expressways"] += 1
                continue
            if name not in name_ids:
                name_ids[name] = len(names)
                names.append(name)
            width = 12 if any(kind in name for kind in ("BLVD", "CAUSEWAY", "HWY")) else 10 if any(kind in name for kind in ("AVE", "RD")) else 8
            for coordinates in linestrings(feature.get("geometry") or {}):
                points = [world(point) for point in coordinates]
                parts: list[list[tuple[int, int]]] = []
                current: list[tuple[int, int]] = []
                for a, b in zip(points, points[1:]):
                    segment = clip(a, b)
                    if segment is None:
                        if len(current) >= 2:
                            parts.append(current)
                        current = []
                        continue
                    start, end = segment
                    if current and current[-1] != start:
                        if len(current) >= 2:
                            parts.append(current)
                        current = []
                    if not current:
                        current.append(start)
                    if current[-1] != end:
                        current.append(end)
                if len(current) >= 2:
                    parts.append(current)
                for part in parts:
                    if math.hypot(part[-1][0] - part[0][0], part[-1][1] - part[0][1]) < 2:
                        continue
                    streets.append([name_ids[name], width, [coordinate for point in part for coordinate in point]])
                    stats["line_parts"] += 1
        offset += len(features)
        if offset % 2000 < len(features):
            print(f"Fetched {offset} county road features", flush=True)
        if len(features) < 500:
            break

    payload = json.dumps({"names": names, "roads": streets}, separators=(",", ":")).encode()
    compressed = gzip.compress(payload, compresslevel=9, mtime=0)
    OUT.mkdir(exist_ok=True)
    parts = [compressed[i:i + PART_SIZE] for i in range(0, len(compressed), PART_SIZE)]
    for i, part in enumerate(parts):
        (OUT / f"roads-{i:02}.bin").write_bytes(part)
    (OUT / "roads-meta.json").write_text(json.dumps({
        "source": "Miami-Dade County GIS, Streets @ GeoStreets",
        "sourceUrl": SERVICE.rsplit("/query", 1)[0],
        "extent": [WEST, SOUTH, EAST, NORTH],
        "world": [XMIN, ZMIN, XMAX, ZMAX],
        "parts": len(parts),
        "features": len(seen_ids),
        "roads": len(streets),
        "names": len(names),
        "excludedExpressways": stats["excluded_expressways"],
    }, separators=(",", ":")), encoding="utf-8")
    print(json.dumps({"fetched": offset, "roads": len(streets), "parts": len(parts), "compressedBytes": len(compressed), "excluded": stats["excluded_expressways"]}))


if __name__ == "__main__":
    main()
