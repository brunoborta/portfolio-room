"""Shared settings for the lightmap bake scripts (run inside Blender 5.2)."""

import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
MODELS_DIR = os.path.join(ROOT, "public", "models")
LIGHTMAPS_DIR = os.path.join(ROOT, "public", "lightmaps")
OUT_DIR = os.path.join(HERE, "out")
BAKE_BLEND = os.path.join(OUT_DIR, "bake.blend")
# The room itself: every model, its colors and the light rigs. Committed
# (Git LFS); the bake works on a copy, BAKE_BLEND.
SOURCE_BLEND = os.path.join(HERE, "room-source.blend")

# Lightmap size per model; each is a collection in the source and a glTF.
MODELS = {
    "Room": 2048,
    "Table": 1024,
    "Chair": 512,
    "Clock": 256,
    "Drawer": 256,
    "Purifier": 512,  # the lid's grille unwraps into hundreds of islands
    "Trash": 256,
    "Player": 512,
    "Lamp": 256,
    "Tree": 512,
    "Aquarium": 512,  # small parts: pebbles, seaweed, fish, the little house
    "Sconce": 256,
    "Phone": 128,
}

# Two lightmap sets baked from the same scene and UVs: the year-round room
# with the aquarium, and the holiday room with the tree in its place
# (src/lighting/season.js picks one). Each set hides one model.
SETS = {
    "normal": LIGHTMAPS_DIR,
    "christmas": os.path.join(LIGHTMAPS_DIR, "christmas"),
}
SET_HIDES = {"normal": "Tree", "christmas": "Aquarium"}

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

# Per-bulb random value the app uses to make the tree's bulbs twinkle out
# of step (exported as COLOR_0 on the TreeBulbs mesh only).
TWINKLE_ATTRIBUTE = "TwinklePhase"


def prefixed(model, name):
    return f"{model}{SEP}{name}"


def unprefixed(name):
    return name.split(SEP, 1)[1] if SEP in name else name


def script_args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def three_to_blender(x, y, z):
    """three.js (Y up) to Blender (Z up) coordinates."""
    return (x, -z, y)
