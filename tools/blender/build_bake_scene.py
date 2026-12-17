"""Build the bake scene from the repo's glTFs.

Run: blender -b --factory-startup --python build_bake_scene.py

Imports every model in common.MODELS (all but "Lamp"), adds the floor lamp
and the day and night light rigs, gives every mesh a `lightmap` UV map,
and saves tools/blender/out/bake.blend. Never touches Bruno's own .blend
files.
"""

import json
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    BAKE_BLEND,
    LIGHTMAP_UV,
    MODELS,
    MODELS_DIR,
    OUT_DIR,
    prefixed,
    three_to_blender,
)

# Measured from Room.gltf: the walls meet at x + z = -5.413 (window wall)
# and x - z = 4.724 (foam wall), so the back corner is here (three.js).
FLOOR_Y = 1.12
CORNER = (-0.345, -5.069)
# The lamp stands on the corner's bisector, behind the record player.
LAMP_X, LAMP_Z = CORNER[0], CORNER[1] + 0.75
SHADE_BOTTOM, SHADE_TOP = 5.0, 5.9

# Light travels into the room through the window (the window wall's inward
# normal is +x +z) and slightly down.
SUN_TRAVEL = (1.0, -0.55, 1.0)
MOON_TRAVEL = (0.8, -0.7, 1.0)

# Night-only emitters, as (model, material name).
NIGHT_EMITTERS = {
    ("Table", "Light"): ("#FBFF4D", 6.0),
    ("Table", "Screen 1"): ("#8FA4FF", 1.2),
    ("Table", "Screen 2"): ("#8FA4FF", 1.2),
    ("Lamp", "Lamp Shade"): ("#FFC98A", 5.0),
}


def hex_rgb(value):
    value = value.lstrip("#")
    srgb = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(
        c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb
    )


def import_model(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS_DIR, f"{name}.gltf"))
    objects = [o for o in bpy.data.objects if o not in before]
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    for obj in objects:
        for parent_collection in list(obj.users_collection):
            parent_collection.objects.unlink(obj)
        collection.objects.link(obj)
        obj["model"] = name
        obj.name = prefixed(name, obj.name)
        if obj.type == "MESH":
            obj.data.name = prefixed(name, obj.data.name)
            for slot in obj.material_slots:
                if slot.material and "::" not in slot.material.name:
                    slot.material.name = prefixed(name, slot.material.name)
    return objects


def material(name, color, roughness=0.6, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*hex_rgb(color), 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_mesh_object(name, mesh_op, mat, **kwargs):
    mesh_op(**kwargs)
    obj = bpy.context.active_object
    obj.name = prefixed("Lamp", name)
    obj.data.name = prefixed("Lamp", name)
    obj.data.materials.append(mat)
    obj["model"] = "Lamp"
    return obj


def build_lamp():
    collection = bpy.data.collections.new("Lamp")
    bpy.context.scene.collection.children.link(collection)
    layer_collection = bpy.context.view_layer.layer_collection.children["Lamp"]
    bpy.context.view_layer.active_layer_collection = layer_collection

    metal = material(prefixed("Lamp", "Lamp Metal"), "#2B2B33", 0.4, 0.6)
    shade = material(prefixed("Lamp", "Lamp Shade"), "#F3E6D0", 0.9)

    pole_bottom = FLOOR_Y + 0.08
    add_mesh_object(
        "LampBase",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=32,
        radius=0.34,
        depth=0.08,
        location=three_to_blender(LAMP_X, FLOOR_Y + 0.04, LAMP_Z),
    )
    pole_height = SHADE_BOTTOM + 0.35 - pole_bottom
    add_mesh_object(
        "LampPole",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=12,
        radius=0.035,
        depth=pole_height,
        location=three_to_blender(LAMP_X, pole_bottom + pole_height / 2, LAMP_Z),
    )
    # An open drum shade: a truncated cone without caps, so light leaves
    # through the top and the bottom as well as through the fabric.
    shade_obj = add_mesh_object(
        "LampShade",
        bpy.ops.mesh.primitive_cone_add,
        shade,
        vertices=40,
        radius1=0.52,
        radius2=0.4,
        depth=SHADE_TOP - SHADE_BOTTOM,
        end_fill_type="NOTHING",
        location=three_to_blender(
            LAMP_X, (SHADE_BOTTOM + SHADE_TOP) / 2, LAMP_Z
        ),
    )
    solidify = shade_obj.modifiers.new("thickness", "SOLIDIFY")
    solidify.thickness = 0.02
    bpy.context.view_layer.objects.active = shade_obj
    bpy.ops.object.modifier_apply(modifier=solidify.name)
    bpy.context.view_layer.active_layer_collection = (
        bpy.context.view_layer.layer_collection
    )
    print(f"LAMP at three ({LAMP_X:.3f}, {FLOOR_Y:.3f}, {LAMP_Z:.3f})")


def light_collection(name):
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    return collection


def sun(name, travel, color, strength, angle, collection):
    data = bpy.data.lights.new(name, "SUN")
    data.color = hex_rgb(color)
    data.energy = strength
    data.angle = math.radians(angle)
    obj = bpy.data.objects.new(name, data)
    direction = Vector(three_to_blender(*travel)).normalized()
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    collection.objects.link(obj)


def build_lights():
    day = light_collection("Day Lights")
    sun("Sun", SUN_TRAVEL, "#FFF1DE", 4.0, 3, day)

    night = light_collection("Night Lights")
    sun("Moon", MOON_TRAVEL, "#5D71BF", 0.35, 2, night)
    bulb = bpy.data.lights.new("Lamp Bulb", "POINT")
    bulb.color = hex_rgb("#FFC98A")
    bulb.energy = 220
    bulb.shadow_soft_size = 0.15
    bulb_obj = bpy.data.objects.new("Lamp Bulb", bulb)
    bulb_obj.location = three_to_blender(
        LAMP_X, (SHADE_BOTTOM + SHADE_TOP) / 2, LAMP_Z
    )
    night.objects.link(bulb_obj)

    for name, color, strength in (
        ("Day World", "#DCD6EE", 1.0),
        ("Night World", "#1B2047", 0.08),
    ):
        world = bpy.data.worlds.new(name)
        # Unused worlds are dropped on save; the bake switches between them.
        world.use_fake_user = True
        world.use_nodes = True
        background = world.node_tree.nodes["Background"]
        background.inputs["Color"].default_value = (*hex_rgb(color), 1)
        background.inputs["Strength"].default_value = strength

    # ID properties can't hold mixed lists, so the bake reads this as JSON.
    bpy.context.scene["night_emitters"] = json.dumps(
        {
            prefixed(model, mat): [color, strength]
            for (model, mat), (color, strength) in NIGHT_EMITTERS.items()
        }
    )


def unwrap(model, size):
    meshes = [
        o for o in bpy.data.objects if o.get("model") == model and o.type == "MESH"
    ]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        # A model exported by an earlier bake already carries a lightmap UV
        # as its second map: drop it, so the new one stays TEXCOORD_1.
        layers = obj.data.uv_layers
        while len(layers) > 1:
            layers.remove(layers[-1])
        uv = layers.new(name=LIGHTMAP_UV)
        obj.data.uv_layers.active = uv
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    margin = 4 / size
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(66), island_margin=margin, scale_to_bounds=False
    )
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    print(f"UNWRAP {model}: {len(meshes)} meshes")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name in MODELS:
        if name != "Lamp":
            import_model(name)
    build_lamp()
    build_lights()
    for name, size in MODELS.items():
        unwrap(name, size)
    bpy.ops.wm.save_as_mainfile(filepath=BAKE_BLEND)
    print("BUILD OK", BAKE_BLEND)


main()
