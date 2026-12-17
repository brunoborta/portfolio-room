"""Shared settings for the lightmap bake scripts (run inside Blender 5.2)."""

import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
MODELS_DIR = os.path.join(ROOT, "public", "models")
LIGHTMAPS_DIR = os.path.join(ROOT, "public", "lightmaps")
OUT_DIR = os.path.join(HERE, "out")
BAKE_BLEND = os.path.join(OUT_DIR, "bake.blend")

# Lightmap size per model. "Lamp" is built by build_bake_scene.py.
MODELS = {
    "Room": 2048,
    "Table": 1024,
    "Chair": 512,
    "Clock": 256,
    "Bike": 512,
    "Drawer": 256,
    "Purifier": 256,
    "Trash": 256,
    "Player": 512,
    "Lamp": 256,
}

# Light values are divided by this before they are stored in 8 bits, so
# lamp hotspots above 1.0 survive; the app multiplies it back
# (src/lighting/lightmaps.js).
LIGHTMAP_SCALE = 2.0

# Names in the bake scene are prefixed with their model so that the same
# material name in two models ("Table Top") stays two materials. The export
# strips the prefix again.
SEP = "::"

BAKE_IMAGE_NODE = "LIGHTMAP_BAKE"
LIGHTMAP_UV = "lightmap"


def prefixed(model, name):
    return f"{model}{SEP}{name}"


def unprefixed(name):
    return name.split(SEP, 1)[1] if SEP in name else name


def script_args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def three_to_blender(x, y, z):
    """three.js (Y up) to Blender (Z up) coordinates."""
    return (x, -z, y)
