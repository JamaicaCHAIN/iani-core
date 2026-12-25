#!/usr/bin/env python3
"""Makes the map that ships inside the app: map/world.pmtiles and map/streets.pmtiles.

    pip install pyarrow shapely tippecanoe
    npm pack world-atlas@2 && tar xzf world-atlas-2.*.tgz
    python3 tools/make-map.py package/countries-50m.json

Streets come from Overture Maps, which republishes OpenStreetMap. Parts that
other companies gave Overture are left out, so one licence covers the file. To
add a country, add its box to COUNTRIES and to src/ui/map-style.ts.
"""

import json
import os
import pathlib
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import pyarrow.fs as fs
import pyarrow.parquet as parquet
import shapely.geometry as geometry
import shapely.wkb as wkb

RELEASE = "2026-12-16.0"
COUNTRIES = {  # ISO number: west, south, east, north
    "388": (-78.55, 17.6, -76.05, 18.65),  # Jamaica
    "332": (-74.6, 17.9, -71.6, 20.2),  # Haiti
}
MAP = pathlib.Path(__file__).parent.parent / "map"

# How important each road is, and the zoom at which it appears.
ROADS = {
    "motorway": (1, 6),
    "trunk": (1, 6),
    "primary": (2, 7),
    "secondary": (3, 9),
    "tertiary": (4, 10),
    "unclassified": (5, 12),
    "residential": (5, 12),
    "living_street": (5, 12),
    "pedestrian": (6, 13),
    "service": (6, 13),
    "track": (6, 13),
    "footway": (7, 13),
    "path": (7, 13),
    "steps": (7, 13),
}
PLACES = {
    "city": (1, 6),
    "town": (2, 8),
    "village": (3, 11),
    "macrohood": (4, 12),
    "neighborhood": (4, 13),
    "hamlet": (4, 13),
}
# The letters in map/glyphs. A label with any other would not draw.
LETTERS = [(0x20, 0x3FF), (0x1E00, 0x1EFF), (0x2000, 0x20FF)]


def storage():
    # Arrow does not read these settings by itself.
    return fs.S3FileSystem(
        anonymous=True,
        region="us-west-2",
        proxy_options=os.environ.get("HTTPS_PROXY"),
        tls_ca_file_path=os.environ.get("SSL_CERT_FILE"),
    )


def features(theme, kind, columns):
    """Everything of one kind that touches a country's box and came from OpenStreetMap."""
    bucket = storage()
    folder = f"overturemaps-us-west-2/release/{RELEASE}/theme={theme}/type={kind}"

    def touches(west, south, east, north):
        return any(
            west < e and east > w and south < n and north > s for w, s, e, n in COUNTRIES.values()
        )

    def rows(info):
        file = parquet.ParquetFile(bucket.open_input_file(info.path))
        names = {file.metadata.schema.column(i).path: i for i in range(file.metadata.num_columns)}

        def near(group):
            stats = lambda side: file.metadata.row_group(group).column(names[f"bbox.{side}"]).statistics
            return touches(stats("xmin").min, stats("ymin").min, stats("xmax").max, stats("ymax").max)

        groups = [g for g in range(file.metadata.num_row_groups) if near(g)]
        if not groups:
            return []
        table = file.read_row_groups(groups, columns=[*columns, "geometry", "bbox", "sources"])
        return [
            row
            for row in table.to_pylist()
            if touches(*(row["bbox"][side] for side in ("xmin", "ymin", "xmax", "ymax")))
            and all(source["dataset"] == "OpenStreetMap" for source in row["sources"])
        ]

    files = [info for info in bucket.get_file_info(fs.FileSelector(folder)) if info.size]
    with ThreadPoolExecutor(16) as pool:
        for found in pool.map(rows, files):
            for row in found:
                yield row, wkb.loads(row["geometry"])


def named(row):
    name = (row["names"] or {}).get("primary") or ""
    return name if all(any(a <= ord(c) <= b for a, b in LETTERS) for c in name) else ""


def streets():
    """Yields layer, shape, first zoom and labels."""
    boxes = geometry.MultiPolygon([geometry.box(*box) for box in COUNTRIES.values()])
    for row, shape in features("base", "land", ["subtype", "class"]):
        if "Polygon" not in shape.geom_type:
            continue
        if row["subtype"] == "land":
            yield "land", shape.buffer(0).intersection(boxes), 6, {}
        elif row["subtype"] == "forest":
            yield "green", shape, 9, {}
        elif row["class"] == "beach":
            yield "sand", shape, 11, {}
    for row, shape in features("base", "land_use", ["class"]):
        if "Polygon" in shape.geom_type and row["class"] in ("park", "golf_course", "cemetery"):
            yield "green", shape, 10, {}
    for row, shape in features("base", "water", ["subtype"]):
        if row["subtype"] in ("ocean", "physical", "human_made", "spring"):
            continue
        if "Polygon" in shape.geom_type:
            yield "water", shape, 8, {}
        elif row["subtype"] == "river" and "Line" in shape.geom_type:
            yield "river", shape, 9, {}
    for row, shape in features("transportation", "segment", ["subtype", "class", "names"]):
        if row["subtype"] == "road" and row["class"] in ROADS:
            rank, zoom = ROADS[row["class"]]
            yield "road", shape, zoom, {"rank": rank, "name": named(row)}
    for row, shape in features("divisions", "division", ["subtype", "class", "names", "cartography"]):
        rank, zoom = PLACES.get(row["class"] or row["subtype"], (0, 0))
        if rank and named(row):
            # The best known names win where there is no room for all.
            order = 100 - ((row["cartography"] or {}).get("prominence") or 0)
            yield "place", shape, zoom, {"rank": rank, "order": order, "name": named(row)}


def world(atlas):
    """Country outlines from Natural Earth, which is in the public domain."""
    topology = json.loads(pathlib.Path(atlas).read_text())
    (sx, sy), (tx, ty) = topology["transform"]["scale"], topology["transform"]["translate"]
    arcs = []
    for arc in topology["arcs"]:
        x = y = 0
        line = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            line.append((x * sx + tx, y * sy + ty))
        arcs.append(line)

    def ring(indexes):
        points = []
        for i in indexes:
            line = arcs[i] if i >= 0 else arcs[~i][::-1]
            points += line[1:] if points else line
        return points

    for country in topology["objects"]["countries"]["geometries"]:
        if "arcs" not in country:
            continue
        parts = country["arcs"] if country["type"] == "MultiPolygon" else [country["arcs"]]
        shapes = [geometry.Polygon(ring(p[0]), [ring(hole) for hole in p[1:]]).buffer(0) for p in parts]
        # Streets has a finer outline of these, so the app hides the rough one.
        fine = {"fine": 1} if country.get("id") in COUNTRIES else {}
        for shape in shapes:
            if not shape.is_empty:
                yield "country", shape, 0, fine
        largest = max(shapes, key=lambda shape: shape.area)
        yield "name", largest.representative_point(), 1, {"name": country["properties"]["name"], **fine}


def write(name, layers, *options):
    with tempfile.TemporaryDirectory() as folder:
        files = {}
        for layer, shape, zoom, labels in layers:
            if shape.is_empty:
                continue
            if layer not in files:
                files[layer] = open(f"{folder}/{layer}.json", "w")
            feature = {
                "type": "Feature",
                "properties": {key: value for key, value in labels.items() if value},
                "geometry": geometry.mapping(shape),
                "tippecanoe": {"minzoom": zoom},
            }
            files[layer].write(json.dumps(feature) + "\n")
        for file in files.values():
            file.close()
        subprocess.run(
            ["tippecanoe", "-q", "-f", "-o", str(MAP / name), "-r1", "--coalesce", "--reorder"]
            + ["--drop-smallest-as-needed", *options]
            + [part for layer in files for part in ("-L", f"{layer}:{folder}/{layer}.json")],
            check=True,
        )


if __name__ == "__main__":
    write("world.pmtiles", world(sys.argv[1]), "-Z0", "-z5", "--detect-shared-borders")
    write(
        "streets.pmtiles",
        streets(),
        *("-Z6", "-z13", "-b4", "--simplification=6", "--simplification-at-maximum-zoom=2"),
    )
