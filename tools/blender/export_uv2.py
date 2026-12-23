"""Write the models back to public/models with the lightmap UV as TEXCOORD_1.

Run: blender -b out/bake.blend --python export_uv2.py

Strips the bake scene's "Model::" name prefixes, keeps each material's extras (palette,
glow, lift) for the app, and prints any change in a model's node and part
names against the file it replaces. The names the components read are
pinned by src/components/models/gltfContract.test.js.
"""

import base64
import json
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    BAKE_IMAGE_NODE,
    MODELS,
    MODELS_DIR,
    OUT_DIR,
    TWINKLE_ATTRIBUTE,
    unprefixed,
)


def structure(gltf):
    """What the components depend on: node -> (mesh, [primitive materials])."""
    materials = [m["name"] for m in gltf.get("materials", [])]
    result = {}
    for node in gltf["nodes"]:
        mesh = gltf["meshes"][node["mesh"]] if "mesh" in node else None
        result[node["name"]] = (
            mesh and mesh["name"],
            mesh
            and [
                materials[p["material"]] if "material" in p else None
                for p in mesh["primitives"]
            ],
        )
    return result


def embed_buffers(gltf, folder):
    """Blender 5 only writes a separate .bin; the repo ships one .gltf file."""
    for buffer in gltf["buffers"]:
        path = os.path.join(folder, buffer["uri"])
        with open(path, "rb") as f:
            data = base64.b64encode(f.read()).decode("ascii")
        buffer["uri"] = f"data:application/octet-stream;base64,{data}"
        os.remove(path)


def strip_prefixes(gltf):
    for key in ("nodes", "meshes", "materials"):
        for item in gltf.get(key, []):
            item["name"] = unprefixed(item["name"])
    # Objects and the scene carry the bake's own marks (model, no_bake, the
    # night emitters); only the materials' extras are for the app: palette,
    # glow and lift.
    for scene in gltf.get("scenes", []):
        scene["name"] = "Scene"
        scene.pop("extras", None)
    for node in gltf["nodes"]:
        node.pop("extras", None)
    for mesh in gltf.get("meshes", []):
        mesh.pop("extras", None)
    gltf.pop("extras", None)


def export_model(model, path):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        if obj.get("model") == model:
            obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLTF_SEPARATE",
        use_selection=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
        export_extras=True,
        export_apply=False,
        export_draco_mesh_compression_enable=True,
        # Only the tree's bulbs carry it: their twinkle phase, as COLOR_0.
        export_vertex_color="NAME",
        export_vertex_color_name=TWINKLE_ATTRIBUTE,
    )


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    # The bake's image nodes must not ship as textures.
    for material in bpy.data.materials:
        if material.node_tree and BAKE_IMAGE_NODE in material.node_tree.nodes:
            material.node_tree.nodes.remove(material.node_tree.nodes[BAKE_IMAGE_NODE])

    failed = []
    for model in MODELS:
        tmp = os.path.join(OUT_DIR, f"{model}.gltf")
        export_model(model, tmp)
        with open(tmp, encoding="utf-8") as f:
            gltf = json.load(f)
        embed_buffers(gltf, OUT_DIR)
        strip_prefixes(gltf)

        uv1 = all(
            "TEXCOORD_1" in p["attributes"]
            for m in gltf["meshes"]
            for p in m["primitives"]
        )
        if not uv1:
            failed.append(f"{model}: a primitive has no TEXCOORD_1")
            continue

        target = os.path.join(MODELS_DIR, f"{model}.gltf")
        if os.path.exists(target):
            with open(target, encoding="utf-8") as f:
                before = structure(json.load(f))
            after = structure(gltf)
            if before != after:
                diff = {
                    k: (before.get(k), after.get(k))
                    for k in set(before) | set(after)
                    if before.get(k) != after.get(k)
                }
                # src/components/models/gltfContract.test.js checks the
                # names the app reads; a new item or part is expected.
                print(f"STRUCTURE CHANGED {model} {diff}")

        with open(target, "w", encoding="utf-8") as f:
            json.dump(gltf, f, separators=(",", ":"))
        print(f"EXPORTED {model}: {os.path.getsize(target) / 1024:.0f} KB")

    if failed:
        for line in failed:
            print("EXPORT FAILED", line)
        sys.exit(1)
    print("EXPORT OK")


main()
