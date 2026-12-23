"""Bake the day and night lightmaps from tools/blender/out/bake.blend.

Run: blender -b out/bake.blend --python bake_lightmaps.py -- [--samples N]
     [--only Model,Model] [--themes day,night] [--sets normal,christmas]

Bakes light only (diffuse direct + indirect, no surface color) into the
`lightmap` UV map of every model and writes <set folder>/<Model>-<theme>.webp
(common.SETS), sRGB-encoded after dividing by LIGHTMAP_SCALE. Both sets come
from this one scene, so they share its UVs; never rebuild between them.
"""

import json
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    BAKE_IMAGE_NODE,
    LIGHTMAP_SCALE,
    LIGHTMAP_UV,
    MODELS,
    SET_HIDES,
    SETS,
    script_args,
)


def option(name, default):
    args = script_args()
    return args[args.index(name) + 1] if name in args else default


def hex_rgb(value):
    value = value.lstrip("#")
    srgb = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(
        c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb
    )


def use_gpu(scene, samples):
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
        except TypeError:
            continue
        prefs.get_devices()
        gpus = [d for d in prefs.devices if d.type == backend]
        if gpus:
            for device in prefs.devices:
                device.use = device.type == backend
            scene.cycles.device = "GPU"
            print(f"DEVICE {backend}: {[d.name for d in gpus]}")
            break
    else:
        print("DEVICE CPU")
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False
    # Encode with the plain sRGB curve when saving (not AgX/Filmic).
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.quality = 90


def set_theme(scene, theme):
    night = theme == "night"
    bpy.data.collections["Day Lights"].hide_render = night
    bpy.data.collections["Night Lights"].hide_render = not night
    scene.world = bpy.data.worlds["Night World" if night else "Day World"]
    emitters = json.loads(scene["night_emitters"])
    for name, (color, strength) in emitters.items():
        bsdf = bpy.data.materials[name].node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Emission Color"].default_value = (*hex_rgb(color), 1)
        bsdf.inputs["Emission Strength"].default_value = strength if night else 0


def bake_target(model, size, name):
    image = bpy.data.images.new(name, size, size, alpha=False, float_buffer=True)
    for obj in model_meshes(model):
        for slot in obj.material_slots:
            nodes = slot.material.node_tree.nodes
            node = nodes.get(BAKE_IMAGE_NODE) or nodes.new("ShaderNodeTexImage")
            node.name = BAKE_IMAGE_NODE
            node.image = image
            nodes.active = node
    return image


def model_meshes(model):
    return [
        o
        for o in bpy.data.objects
        if o.get("model") == model and o.type == "MESH" and not o.get("no_bake")
    ]


def denoise_scene():
    """A tiny Workbench scene whose compositor runs OpenImageDenoise on an
    image; rendering it writes the denoised lightmap."""
    scene = bpy.data.scenes.get("Denoise")
    if scene:
        return scene
    scene = bpy.data.scenes.new("Denoise")
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.use_compositing = True
    scene.render.resolution_percentage = 100
    camera = bpy.data.objects.new("Denoise Camera", bpy.data.cameras.new("Denoise"))
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.quality = 90

    tree = bpy.data.node_groups.new("Denoise Lightmap", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    source = tree.nodes.new("CompositorNodeImage")
    source.name = "Source"
    denoise = tree.nodes.new("CompositorNodeDenoise")
    denoise.inputs["HDR"].default_value = False
    output = tree.nodes.new("NodeGroupOutput")
    tree.links.new(source.outputs["Image"], denoise.inputs["Image"])
    # Denoising a lightmap blurs across its islands' texels with no idea of
    # the shape, smearing the light of one facet into the next: faceted
    # models came out melted. The model's normals, baked into the same UVs,
    # show it where the surface folds; OpenImageDenoise takes them only with
    # an albedo, and a lightmap holds light alone, so that one is white.
    normal = tree.nodes.new("CompositorNodeImage")
    normal.name = "Normal"
    tree.links.new(normal.outputs["Image"], denoise.inputs["Normal"])
    albedo = tree.nodes.new("CompositorNodeImage")
    albedo.name = "Albedo"
    tree.links.new(albedo.outputs["Image"], denoise.inputs["Albedo"])
    tree.links.new(denoise.outputs["Image"], output.inputs[0])
    scene.compositing_node_group = tree
    return scene


def save(image, normal, path):
    pixels = np.empty(image.size[0] * image.size[1] * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(-1, 4)
    pixels[:, :3] = np.clip(pixels[:, :3] / LIGHTMAP_SCALE, 0, 1)
    pixels[:, 3] = 1
    image.pixels.foreach_set(pixels.ravel())

    scene = denoise_scene()
    scene.render.resolution_x, scene.render.resolution_y = image.size
    nodes = scene.compositing_node_group.nodes
    nodes["Source"].image = image
    nodes["Normal"].image = normal
    nodes["Albedo"].image = white(*image.size)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=scene.name)
    return os.path.getsize(path)


def white(width, height):
    image = bpy.data.images.get("White Albedo")
    if image and tuple(image.size) == (width, height):
        return image
    if image:
        bpy.data.images.remove(image)
    image = bpy.data.images.new("White Albedo", width, height, float_buffer=True)
    image.pixels.foreach_set(np.ones(width * height * 4, dtype=np.float32))
    return image


def bake_normals(model, size, margin):
    """The model's object-space normals in its lightmap UVs, from -1 to 1,
    as the denoiser's guide."""
    image = bake_target(model, size, f"{model}-normal")
    scene = bpy.context.scene
    samples = scene.cycles.samples
    scene.cycles.samples = 16
    bpy.ops.object.bake(
        type="NORMAL",
        normal_space="OBJECT",
        margin=margin,
        margin_type="EXTEND",
        use_clear=True,
        target="IMAGE_TEXTURES",
        uv_layer=LIGHTMAP_UV,
    )
    scene.cycles.samples = samples
    pixels = np.empty(size * size * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(-1, 4)
    pixels[:, :3] = pixels[:, :3] * 2 - 1
    image.pixels.foreach_set(pixels.ravel())
    return image


def main():
    scene = bpy.context.scene
    use_gpu(scene, int(option("--samples", "1024")))
    only = option("--only", ",".join(MODELS)).split(",")
    themes = option("--themes", "day,night").split(",")
    sets = option("--sets", ",".join(SETS)).split(",")

    total = 0
    for set_name in sets:
        folder = SETS[set_name]
        os.makedirs(folder, exist_ok=True)
        hidden = SET_HIDES[set_name]
        for model in MODELS:
            bpy.data.collections[model].hide_render = model == hidden
        for theme in themes:
            set_theme(scene, theme)
            # The tree's glow belongs to the holiday night only, the
            # aquarium's to the year-round one.
            bpy.data.collections["Tree Lights"].hide_render = not (
                set_name == "christmas" and theme == "night"
            )
            bpy.data.collections["Aquarium Lights"].hide_render = not (
                set_name == "normal" and theme == "night"
            )
            for model in only:
                if model == hidden:
                    continue
                total += bake_model(model, theme, folder, set_name)
    print(f"BAKE OK total {total / 1024 / 1024:.2f} MB")


def bake_model(model, theme, folder, set_name):
    """Bakes one model's light for the current set and theme; returns bytes."""
    size = MODELS[model]
    margin = max(4, size // 128)
    meshes = model_meshes(model)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        obj.data.uv_layers.active = obj.data.uv_layers[LIGHTMAP_UV]
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    normal = bake_normals(model, size, margin)
    image = bake_target(model, size, f"{model}-{theme}")
    bpy.ops.object.bake(
        type="DIFFUSE",
        pass_filter={"DIRECT", "INDIRECT"},
        margin=margin,
        margin_type="EXTEND",
        use_clear=True,
        target="IMAGE_TEXTURES",
        uv_layer=LIGHTMAP_UV,
    )
    path = os.path.join(folder, f"{model}-{theme}.webp")
    size_bytes = save(image, normal, path)
    print(f"BAKED {set_name} {model}-{theme}: {size}px {size_bytes / 1024:.0f} KB")
    return size_bytes


main()
