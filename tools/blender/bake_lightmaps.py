"""Bake the day and night lightmaps from tools/blender/out/bake.blend.

Run: blender -b out/bake.blend --python bake_lightmaps.py -- [--samples N]
     [--only Model,Model] [--themes day,night]

Bakes light only (diffuse direct + indirect, no surface color) into the
`lightmap` UV map of every model and writes
public/lightmaps/<Model>-<theme>.webp, sRGB-encoded after dividing by
LIGHTMAP_SCALE.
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
    LIGHTMAPS_DIR,
    MODELS,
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


def bake_target(model, size, theme):
    image = bpy.data.images.new(
        f"{model}-{theme}", size, size, alpha=False, float_buffer=True
    )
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
        o for o in bpy.data.objects if o.get("model") == model and o.type == "MESH"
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
    tree.links.new(denoise.outputs["Image"], output.inputs[0])
    scene.compositing_node_group = tree
    return scene


def save(image, path):
    pixels = np.empty(image.size[0] * image.size[1] * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(-1, 4)
    pixels[:, :3] = np.clip(pixels[:, :3] / LIGHTMAP_SCALE, 0, 1)
    pixels[:, 3] = 1
    image.pixels.foreach_set(pixels.ravel())

    scene = denoise_scene()
    scene.render.resolution_x, scene.render.resolution_y = image.size
    scene.compositing_node_group.nodes["Source"].image = image
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=scene.name)
    return os.path.getsize(path)


def main():
    scene = bpy.context.scene
    use_gpu(scene, int(option("--samples", "1024")))
    only = option("--only", ",".join(MODELS)).split(",")
    themes = option("--themes", "day,night").split(",")
    os.makedirs(LIGHTMAPS_DIR, exist_ok=True)

    total = 0
    for theme in themes:
        set_theme(scene, theme)
        for model in only:
            size = MODELS[model]
            image = bake_target(model, size, theme)
            meshes = model_meshes(model)
            bpy.ops.object.select_all(action="DESELECT")
            for obj in meshes:
                obj.data.uv_layers.active = obj.data.uv_layers[LIGHTMAP_UV]
                obj.select_set(True)
            bpy.context.view_layer.objects.active = meshes[0]
            bpy.ops.object.bake(
                type="DIFFUSE",
                pass_filter={"DIRECT", "INDIRECT"},
                margin=max(4, size // 128),
                margin_type="EXTEND",
                use_clear=True,
                target="IMAGE_TEXTURES",
                uv_layer=LIGHTMAP_UV,
            )
            path = os.path.join(LIGHTMAPS_DIR, f"{model}-{theme}.webp")
            size_bytes = save(image, path)
            total += size_bytes
            print(f"BAKED {model}-{theme}: {size}px {size_bytes / 1024:.0f} KB")
    print(f"BAKE OK total {total / 1024 / 1024:.2f} MB")


main()
