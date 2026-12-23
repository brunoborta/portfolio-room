"""Prepare the bake's copy of the room for baking.

Run: blender -b out/bake.blend --python unwrap_lightmaps.py

run.mjs first copies room-source.blend to out/bake.blend: this works on that
copy and never on the source. In the source, Room and Table are one object
per item, in folders. Here each goes back to one mesh, so its glTF keeps the
nodes, meshes and part numbers the components use. Then every model gets a
`lightmap` UV map, and the copy is saved.
"""

import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import LIGHTMAP_UV, MODELS, prefixed  # noqa: E402


def join_items(model):
    """Joins the objects marked `join = model` into one, named as the glTF
    node, with its materials in the order the source keeps
    (`material_order` on the model's collection). A material the order
    doesn't know yet goes at the end."""
    items = [o for o in bpy.data.objects if o.get("join") == model]
    if not items:
        return
    collection = bpy.data.collections[model]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in items:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = items[0]
    if len(items) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = prefixed(model, model)
    joined.data.name = prefixed(model, collection["mesh_name"])
    del joined["join"]

    mesh = joined.data
    materials = [m for m in mesh.materials]
    names = [m.name.split("::", 1)[-1] for m in materials]
    order = list(collection["material_order"])
    unknown = sorted(n for n in names if n not in order)
    for name in unknown:
        print(f"MATERIAL ORDER {model}: {name} is not in material_order; it goes last")
    wanted = [n for n in order if n in names] + unknown
    by_name = dict(zip(names, materials))
    old_to_new = [wanted.index(n) for n in names]
    indices = [0] * len(mesh.polygons)
    mesh.polygons.foreach_get("material_index", indices)
    mesh.materials.clear()
    for name in wanted:
        mesh.materials.append(by_name[name])
    mesh.polygons.foreach_set("material_index", [old_to_new[i] for i in indices])
    mesh.update()
    print(f"JOIN {model}: {len(items)} items, {len(wanted)} materials")


def unwrap(model, size):
    meshes = [
        o for o in bpy.data.objects if o.get("model") == model and o.type == "MESH"
    ]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        # A copy of a model unwrapped before carries a lightmap UV as its
        # second map: drop it, so the new one stays TEXCOORD_1.
        layers = obj.data.uv_layers
        while len(layers) > 1:
            layers.remove(layers[-1])
        # The lightmap must be the second map (TEXCOORD_1): a mesh made with
        # no UVs, like the duck, gets an empty first one.
        if not layers:
            layers.new(name="UVMap")
        uv = layers.new(name=LIGHTMAP_UV)
        obj.data.uv_layers.active = uv
        # What moves (the duck, the tray, the clock's hands) isn't baked: it
        # keeps an empty lightmap UV and leaves the atlas to what is.
        obj.select_set(not obj.get("no_bake"))
    baked = [o for o in meshes if not o.get("no_bake")]
    bpy.context.view_layer.objects.active = baked[0]
    margin = 4 / size
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    # glTF stores a mesh split at every seam of its colors and normals, so
    # an imported curtain is thousands of loose strips, each unwrapped into
    # an island thinner than a lightmap pixel that bakes black. Welding the
    # shared vertices lets the unwrap keep whole surfaces together; the
    # export splits them again where the per-corner data differs. Marking
    # the welded edges whose normals differed as sharp keeps faceted models,
    # like the statue on the desk, faceted. The source is already welded, so
    # this only matters for what a change brings in.
    bpy.ops.mesh.remove_doubles(threshold=1e-5, use_sharp_edge_from_normals=True)
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(66), island_margin=margin, scale_to_bounds=False
    )
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    print(f"UNWRAP {model}: {len(baked)} of {len(meshes)} meshes")


def unchosen_colors():
    """The materials on the models without a chosen color (their `palette`
    mark), checked before the bake so a missing one costs seconds, not the
    whole bake. Light rigs and helpers aren't models: their materials don't
    count."""
    materials = {
        slot.material
        for obj in bpy.data.objects
        if obj.get("model") and obj.type == "MESH"
        for slot in obj.material_slots
        if slot.material
    }
    return sorted(m.name for m in materials if not m.get("palette"))


def main():
    unchosen = unchosen_colors()
    if unchosen:
        for name in unchosen:
            print("UNWRAP FAILED material", name, "has no palette color")
        sys.exit(1)
    for model in MODELS:
        join_items(model)
    for model, size in MODELS.items():
        unwrap(model, size)
    bpy.ops.wm.save_mainfile()
    print("UNWRAP OK", bpy.data.filepath)


if __name__ == "__main__":
    main()
