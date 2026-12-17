"""Bake the IU Bloomington tree inventory into public/trees.bin.

Source: Indiana University Woodland Campus Initiative tree inventory
(https://cpf.iu.edu/woodland/tree-maps.html), served as the public ArcGIS
layer below. Only position, species group and trunk diameter are kept.

Run from the project root with Python 3 and pyproj:
    python3 scripts/trees.py               # fetch the live layer
    python3 scripts/trees.py inventory.json  # or a saved list of rows

Each record is 6 bytes, little endian: int16 east * 8, int16 south * 8
(campus metres, same frame as campus.json), uint8 kind, uint8 DBH inches.
Kinds: 0 shade tree, 1 small flowering or understory tree, 2 conifer,
3 columnar or weeping form drawn as a narrow crown.
"""
import json
import struct
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from pyproj import Transformer

LAYER = ("https://services.arcgis.com/tKsJAIiLjd90D5q2/arcgis/rest/services/"
         "IUSystemTress_MASTER_CLEANED/FeatureServer/0/query")

CONIFER = ("spruce", "pine", "hemlock", "fir", "cedar", "arborvitae", "cypress",
           "juniper", "yew", "redwood", "larch", "douglas")
SMALL = ("redbud", "dogwood", "serviceberry", "crabapple", "hawthorn", "cherry",
         "magnolia", "pear", "japanese maple", "lilac", "musclewood", "ironwood",
         "witch hazel", "fringetree", "buckeye", "silverbell", "snowbell",
         "stewartia", "sumac", "hydrangea", "rose of sharon", "peach", "apple",
         "plum", "filbert", "possumhaw", "winterberry", "wahoo", "nannyberry",
         "juneberry", "mountain ash", "mountainash", "amur maple", "paperbark",
         "trident maple", "vine maple", "striped maple", "hedge maple", "holly",
         "devil's walkingstick", "raspberry", "buckthorn", "sourwood", "redosier",
         "persimmon", "golden rain", "mimosa", "sassafras")
NARROW = ("weeping", "corkscrew", "lombardy", "columnar", "fastigiata")
SKIP = ("dead", "removed", "stump")


def kind(name):
    n = (name or "").lower()
    if any(k in n for k in SKIP):
        return None
    if any(k in n for k in NARROW):
        return 3
    # Bald and pond cypress are deciduous but keep a conical habit.
    if any(k in n for k in CONIFER):
        return 2
    if any(k in n for k in SMALL):
        return 1
    return 0


def fetch():
    rows, offset = [], 0
    while True:
        query = urllib.parse.urlencode({
            "where": "Campus_1='IUB'",
            "outFields": "FID,Common_N_1,DBH_1",
            "outSR": 4326,
            "orderByFields": "FID",
            "resultOffset": offset,
            "resultRecordCount": 2000,
            "f": "json",
        })
        with urllib.request.urlopen(LAYER + "?" + query, timeout=60) as r:
            page = json.load(r)
        for f in page.get("features", []):
            a, g = f["attributes"], f.get("geometry") or {}
            rows.append({"lon": g.get("x"), "lat": g.get("y"),
                         "common": a["Common_N_1"], "dbh": a["DBH_1"]})
        if not page.get("exceededTransferLimit"):
            return rows
        offset += 2000


rows = json.loads(Path(sys.argv[1]).read_text()) if len(sys.argv) > 1 else fetch()
project = Transformer.from_crs(4326, 26916, always_xy=True)
west, north, east, south = json.loads(Path("public/campus.json").read_bytes())["bounds"]
seen, out, counts = set(), bytearray(), [0, 0, 0, 0]
for r in rows:
    k = kind(r["common"])
    if k is None or r["lon"] is None or r["lat"] is None:
        continue
    e, n = project.transform(r["lon"], r["lat"])
    x, z = e - 540896, 4335365 - n
    if not (west < x < east and north < z < south):
        continue
    key = (round(x * 3), round(z * 3))
    if key in seen:
        continue
    seen.add(key)
    dbh = max(1, min(255, round(r["dbh"] or 6)))
    out += struct.pack("<hhBB", round(x * 8), round(z * 8), k, dbh)
    counts[k] += 1
Path("public/trees.bin").write_bytes(out)
print(len(out) // 6, "trees", dict(zip(["shade", "small", "conifer", "narrow"], counts)))
