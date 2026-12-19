"""Build the bake scene from the repo's glTFs.

Run: blender -b --factory-startup --python build_bake_scene.py

Imports every model in common.MODELS except the GENERATED ones, builds the
floor lamp, the Christmas tree, the wall sconce, the record player and the phone, adds the day and night light rigs, gives every mesh a `lightmap` UV map,
and saves tools/blender/out/bake.blend. Never touches Bruno's own .blend
files.
"""

import json
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    BAKE_BLEND,
    GENERATED,
    LIGHTMAP_UV,
    MODELS,
    MODELS_DIR,
    OUT_DIR,
    SOURCES_DIR,
    TWINKLE_ATTRIBUTE,
    prefixed,
    three_to_blender,
    unprefixed,
)

# Measured from Room.gltf (three.js coordinates): the floor, the window wall
# at x + z = -5.413 and the foam wall at x - z = 4.724.
FLOOR_Y = 1.12
FOAM_WALL = 4.724
# The lamp stands in the back corner, on its bisector, 0.88 from each wall
# so it doesn't hug them.
LAMP_X, LAMP_Z = -0.345, -3.969
SHADE_BOTTOM, SHADE_TOP = 5.0, 5.9
# A table lamp of the same style stands on the drawer behind the air
# purifier (the drawer grew to make room, see Drawer.jsx), its shade above
# the purifier's top so it lights it at night. It stays left of the desk's
# top, which overhangs the drawer's right side.
DRAWER_TOP = 2.82
SMALL_LAMP_X, SMALL_LAMP_Z = -5.452, 1.407
SMALL_SHADE_BOTTOM, SMALL_SHADE_TOP = 3.5, 3.85

# The holiday tree takes the bike's spot (measured bike center: 2.95, -0.33),
# a little closer to the foam wall, and stays below the foam panels
# (lowest at y 4.94). The room lies on the -x +z side of the foam wall.
TREE_TOP = 4.75
INTO_ROOM = (-math.sqrt(0.5), math.sqrt(0.5))
# The tree stands out from the foam wall, centred, from the room's camera,
# under the gap between the second and third foam panels.
TREE_ALONG, TREE_DEPTH = 2.65, 0.95  # as by_foam_wall measures them
TREE_X = FOAM_WALL / 2 + TREE_ALONG * math.sqrt(0.5) + TREE_DEPTH * INTO_ROOM[0]
TREE_Z = -FOAM_WALL / 2 + TREE_ALONG * math.sqrt(0.5) + TREE_DEPTH * INTO_ROOM[1]

# A wall sconce above the clock lights it at night, so the hands, which
# follow the visitor's time, can be seen. The clock hangs on the window wall
# (inward normal +x +z) with its center at (-5.563, 7.177, 0.288).
WINDOW_NORMAL = (math.sqrt(0.5), math.sqrt(0.5))
SCONCE_WALL = (-5.632, 8.3, 0.219)  # on the wall, above the clock
SCONCE_REACH = 0.45  # how far the arm holds the shade off the wall

# The record player: Bruno's original gramophone, taken whole from his
# player.glb (the room's copy had faces culled for the old camera), on a
# rebuilt stand. It stands square to the foam wall, between the lamp's
# corner and the tree, with its horn facing into the room.
GRAMOPHONE = os.path.join(SOURCES_DIR, "gramophone.glb")
GRAMOPHONE_SCALE = 0.78  # keeps the record 0.71 across, as it was
# In the source the horn opens toward -y and the crank sticks out at +x;
# turned by -135 degrees, still square to the wall, the crank faces the open
# room (so the camera sees it turn) and the horn opens toward the lamp.
# The source turns the whole gramophone -38.7 degrees; the build squares it
# up first, so these yaws are the case's and the stand's own. -45 degrees
# (128.7 on the #debug panel from the old -135) sets the case square to the
# foam wall, horn to the side and crank toward the room.
GRAMOPHONE_YAW = -math.pi / 4
STAND_YAW = -3 * math.pi / 4
# Source materials -> the names the app colors.
GRAMOPHONE_MATERIALS = {
    "Wood.001": "Earth",
    "Gold": "Gold",
    "Gold.001": "Gold",
    "Silver": "Silver",
    "Black": "Black",
    "White": "White.002",
}
# Mesh name per material, and the bake colors (src/lighting/roomMaterials.js).
PLAYER_PARTS = {
    "Earth": ("PlayerCase", "#6E4F3D"),
    "Gold": ("PlayerHorn", "#BD8F76"),
    "Silver": ("PlayerMetal", "#696969"),
    "Black": ("PlayerRecord", "#111111"),
    "White.002": ("PlayerLabel", "#E7E7E7"),
}
CRANK_PARTS = {"Silver": "PlayerCrankArm", "Earth": "PlayerCrankHandle"}
# The source's crank is too small to see turning from the room's camera.
CRANK_SCALE = 1.6
STAND_SIDE = 0.9  # a hair inside the case (0.92), so the crank turns clear of it
STAND_TOP_Y = 2.78  # the old stand's height
STAND_ALONG = -0.32  # along the foam wall from where it meets x + z = 0
STAND_DEPTH = 0.93  # from the foam wall to the stand's center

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
    ("Tree", "Tree Bulbs"): ("#FFD9A0", 8.0),
    ("Sconce", "Sconce Bulb"): ("#FFE0B5", 10.0),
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


# The microphone on its boom arm, clamped to the desk's front edge, crossed
# the desk between the camera and the phone, so it is left out. A box in
# three.js coordinates: its parts are the only faces of these materials in
# it. Once a bake has written the Table without it, there is nothing left
# to remove.
MICROPHONE_BOX = ((-4.35, 2.9, 0.45), (-2.74, 3.7, 1.45))
MICROPHONE_MATERIALS = {"Handle Camera", "microfone foam"}


def remove_microphone():
    obj = next(
        o for o in bpy.data.objects if o.get("model") == "Table" and o.type == "MESH"
    )
    low, high = MICROPHONE_BOX
    world = obj.matrix_world

    def inside(co):
        point = world @ co
        three = (point.x, point.z, -point.y)
        return all(a <= b <= c for a, b, c in zip(low, three, high))

    names = [
        unprefixed(slot.material.name) if slot.material else None
        for slot in obj.material_slots
    ]
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    doomed = [
        f
        for f in bm.faces
        if names[f.material_index] in MICROPHONE_MATERIALS
        and all(inside(v.co) for v in f.verts)
    ]
    bmesh.ops.delete(bm, geom=doomed, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    print(f"MICROPHONE: {len(doomed)} faces removed")


# The curtain rod is two bars that overlapped in the middle, along this
# stretch of the Room mesh's own x axis: the shared surface z-fought on
# screen and baked black. The right bar's start moves onto the left bar's
# end, and the two caps left inside the joint go.
ROD_AXIS = (5.886, 13.167)  # y and z of its axis, in the Room mesh
ROD_RADIUS = 0.2
ROD_OVERLAP = (-0.63038, -0.48218)


def join_curtain_rod():
    obj = next(
        o for o in bpy.data.objects if o.get("model") == "Room" and o.type == "MESH"
    )
    start, end = ROD_OVERLAP
    bm = bmesh.new()
    bm.from_mesh(obj.data)

    def on_rod(co):
        return math.hypot(co.y - ROD_AXIS[0], co.z - ROD_AXIS[1]) < ROD_RADIUS

    moved = [v for v in bm.verts if abs(v.co.x - start) < 1e-4 and on_rod(v.co)]
    for v in moved:
        v.co.x = end
    caps = [
        f
        for f in bm.faces
        if all(abs(v.co.x - end) < 1e-4 and on_rod(v.co) for v in f.verts)
    ]
    bmesh.ops.delete(bm, geom=caps, context="FACES")
    flat = [f for f in bm.faces if f.calc_area() < 1e-9]
    bmesh.ops.delete(bm, geom=flat, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    print(f"CURTAIN ROD: {len(moved)} vertices moved, {len(caps) + len(flat)} faces removed")


# On the air purifier's top, a grey disc lies under the white collar and
# ring, whose edges are notched: it showed through them as grey teeth. Seen
# only through those notches, it turns white. World height, Blender axes.
PURIFIER_DISC_Z = (3.273, 3.283)


def whiten_purifier_disc():
    obj = next(
        o
        for o in bpy.data.objects
        if o.get("model") == "Purifier" and o.type == "MESH"
    )
    names = [
        unprefixed(slot.material.name) if slot.material else None
        for slot in obj.material_slots
    ]
    white = next(i for i, n in enumerate(names) if n.startswith("White"))
    world = obj.matrix_world
    low, high = PURIFIER_DISC_Z
    turned = 0
    for face in obj.data.polygons:
        if not names[face.material_index].startswith("Air Purifier"):
            continue
        heights = [(world @ obj.data.vertices[i].co).z for i in face.vertices]
        if all(low <= z <= high for z in heights):
            face.material_index = white
            turned += 1
    print(f"PURIFIER DISC: {turned} faces turned white")


def material(name, color, roughness=0.6, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*hex_rgb(color), 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_mesh_object(model, name, mesh_op, mat, **kwargs):
    mesh_op(**kwargs)
    obj = bpy.context.active_object
    obj.name = prefixed(model, name)
    obj.data.name = prefixed(model, name)
    obj.data.materials.append(mat)
    obj["model"] = model
    return obj


def model_collection(name):
    """A new collection that receives the objects created next."""
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    layer_collection = bpy.context.view_layer.layer_collection.children[name]
    bpy.context.view_layer.active_layer_collection = layer_collection


def end_model_collection():
    bpy.context.view_layer.active_layer_collection = (
        bpy.context.view_layer.layer_collection
    )


def join(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    joined.data.name = name
    return joined


def add_lamp(prefix, x, z, floor, base, pole_radius, shade, shade_radii, metal, cloth):
    """A lamp standing on `floor` at three.js (x, z): a disc base of
    (radius, height), a pole and an open drum shade between shade = (bottom,
    top) heights, so light leaves through its top and bottom too."""
    base_radius, base_height = base
    shade_bottom, shade_top = shade
    add_mesh_object(
        "Lamp",
        f"{prefix}Base",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=32,
        radius=base_radius,
        depth=base_height,
        location=three_to_blender(x, floor + base_height / 2, z),
    )
    pole_bottom = floor + base_height
    pole_height = shade_bottom + (shade_top - shade_bottom) * 0.4 - pole_bottom
    add_mesh_object(
        "Lamp",
        f"{prefix}Pole",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=12,
        radius=pole_radius,
        depth=pole_height,
        location=three_to_blender(x, pole_bottom + pole_height / 2, z),
    )
    shade_obj = add_mesh_object(
        "Lamp",
        f"{prefix}Shade",
        bpy.ops.mesh.primitive_cone_add,
        cloth,
        vertices=40,
        radius1=shade_radii[0],
        radius2=shade_radii[1],
        depth=shade_top - shade_bottom,
        end_fill_type="NOTHING",
        location=three_to_blender(x, (shade_bottom + shade_top) / 2, z),
    )
    solidify = shade_obj.modifiers.new("thickness", "SOLIDIFY")
    solidify.thickness = shade_radii[0] * 0.04
    bpy.context.view_layer.objects.active = shade_obj
    bpy.ops.object.modifier_apply(modifier=solidify.name)


def build_lamp():
    model_collection("Lamp")

    metal = material(prefixed("Lamp", "Lamp Metal"), "#2B2B33", 0.4, 0.6)
    shade = material(prefixed("Lamp", "Lamp Shade"), "#F3E6D0", 0.9)
    add_lamp(
        "Lamp", LAMP_X, LAMP_Z, FLOOR_Y, (0.34, 0.08), 0.035,
        (SHADE_BOTTOM, SHADE_TOP), (0.52, 0.4), metal, shade,
    )
    add_lamp(
        "SmallLamp", SMALL_LAMP_X, SMALL_LAMP_Z, DRAWER_TOP, (0.15, 0.04), 0.018,
        (SMALL_SHADE_BOTTOM, SMALL_SHADE_TOP), (0.26, 0.19), metal, shade,
    )
    end_model_collection()
    print(f"LAMP at three ({LAMP_X:.3f}, {FLOOR_Y:.3f}, {LAMP_Z:.3f})")


def tree_point(height, radius, angle):
    """three.js position on the tree's axis frame (height above the floor)."""
    return three_to_blender(
        TREE_X + radius * math.cos(angle),
        FLOOR_Y + height,
        TREE_Z + radius * math.sin(angle),
    )


def build_tree():
    model_collection("Tree")
    rng = random.Random(25)  # the same tree on every build

    branches = material(prefixed("Tree", "Tree Branches"), "#2F5D50", 0.8)
    trunk = material(prefixed("Tree", "Tree Trunk"), "#6B4A3A", 0.9)
    star = material(prefixed("Tree", "Tree Star"), "#F2D16B", 0.4, 0.3)
    bulbs = material(prefixed("Tree", "Tree Bulbs"), "#FFD9A0", 0.3)
    ornaments = {
        "Yellow": material(prefixed("Tree", "Ornament Yellow"), "#F2D16B", 0.3, 0.4),
        "Navy": material(prefixed("Tree", "Ornament Navy"), "#2D3671", 0.3, 0.4),
        "Lilac": material(prefixed("Tree", "Ornament Lilac"), "#A99CC8", 0.3, 0.4),
    }

    add_mesh_object(
        "Tree",
        "TreeTrunk",
        bpy.ops.mesh.primitive_cylinder_add,
        trunk,
        vertices=8,
        radius=0.13,
        depth=0.4,
        location=tree_point(0.2, 0, 0),
    )

    # Stacked faceted cones, low-poly like the rest of the room. Each tier
    # starts inside the one below so no gap shows.
    base, depth, step = 0.3, 1.15, 0.72
    radii = (0.85, 0.7, 0.54, 0.38)
    tiers = []
    for i, radius in enumerate(radii):
        bottom = base + i * step
        tier = add_mesh_object(
            "Tree",
            f"TreeTier{i}",
            bpy.ops.mesh.primitive_cone_add,
            branches,
            vertices=9,
            radius1=radius,
            radius2=0,
            depth=depth,
            location=tree_point(bottom + depth / 2, 0, 0),
            rotation=(0, 0, rng.uniform(0, math.pi)),
        )
        tiers.append((tier, bottom, radius))
    branch_top = base + (len(radii) - 1) * step + depth
    join([t for t, _, _ in tiers], prefixed("Tree", "TreeBranches"))

    add_mesh_object(
        "Tree",
        "TreeStar",
        bpy.ops.mesh.primitive_ico_sphere_add,
        star,
        subdivisions=1,
        radius=0.15,
        location=tree_point(branch_top + 0.05, 0, 0),
    )

    def surface_radius(height):
        """The outermost tier's radius at a height above the floor."""
        best = 0
        for _, bottom, radius in tiers:
            if bottom <= height <= bottom + depth:
                best = max(best, radius * (1 - (height - bottom) / depth))
        return best

    # Ornaments hang just under each tier's rim, spread around it.
    names = list(ornaments)
    balls = {name: [] for name in names}
    count = 0
    for i, (_, bottom, radius) in enumerate(tiers):
        per_tier = 5 - i
        for j in range(per_tier):
            height = bottom + 0.18
            angle = (j + rng.uniform(-0.2, 0.2)) * 2 * math.pi / per_tier + i
            name = names[count % len(names)]
            count += 1
            balls[name].append(
                add_mesh_object(
                    "Tree",
                    f"Ornament{count}",
                    bpy.ops.mesh.primitive_uv_sphere_add,
                    ornaments[name],
                    segments=8,
                    ring_count=6,
                    radius=0.09,
                    location=tree_point(
                        height, surface_radius(height) + 0.04, angle
                    ),
                )
            )
    for name, objects in balls.items():
        join(objects, prefixed("Tree", f"TreeOrnaments{name}"))

    # A strand of bulbs spiralling up the tree, each with its own random
    # twinkle phase, stored per vertex for the app.
    strand = []
    bulb_count, turns = 42, 5.5
    for i in range(bulb_count):
        t = (i + 0.5) / bulb_count
        height = base + 0.1 + t * (branch_top - base - 0.35)
        angle = t * turns * 2 * math.pi
        strand.append(
            add_mesh_object(
                "Tree",
                f"Bulb{i}",
                bpy.ops.mesh.primitive_ico_sphere_add,
                bulbs,
                subdivisions=1,
                radius=0.045,
                location=tree_point(height, surface_radius(height) + 0.02, angle),
            )
        )
    verts_per_bulb = len(strand[0].data.vertices)
    bulb_mesh = join(strand, prefixed("Tree", "TreeBulbs"))
    phases = [rng.random() for _ in range(bulb_count)]
    attribute = bulb_mesh.data.color_attributes.new(
        TWINKLE_ATTRIBUTE, "FLOAT_COLOR", "POINT"
    )
    for index, value in enumerate(attribute.data):
        phase = phases[index // verts_per_bulb]
        value.color = (phase, 0, 0, 1)

    end_model_collection()
    print(f"TREE at three ({TREE_X:.3f}, {FLOOR_Y:.3f}, {TREE_Z:.3f})")


def off_wall(distance, height):
    """three.js point `distance` in front of the sconce's wall plate."""
    x, _, z = SCONCE_WALL
    return three_to_blender(
        x + WINDOW_NORMAL[0] * distance, height, z + WINDOW_NORMAL[1] * distance
    )


def build_sconce():
    model_collection("Sconce")
    metal = material(prefixed("Sconce", "Sconce Metal"), "#F2D16B", 0.4, 0.6)
    bulb = material(prefixed("Sconce", "Sconce Bulb"), "#FFE2B0", 0.3)
    y = SCONCE_WALL[1]
    # The disc and the arm point along the wall's normal, Blender's
    # (0.71, -0.71, 0): a quarter turn about X lays the cylinder's Z axis
    # along -Y, then 45 degrees about Z swings it onto the normal.
    along_normal = (math.pi / 2, 0, math.pi / 4)
    add_mesh_object(
        "Sconce",
        "SconcePlate",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=24,
        radius=0.2,
        depth=0.04,
        location=off_wall(0.02, y),
        rotation=along_normal,
    )
    add_mesh_object(
        "Sconce",
        "SconceArm",
        bpy.ops.mesh.primitive_cylinder_add,
        metal,
        vertices=10,
        radius=0.025,
        depth=SCONCE_REACH,
        location=off_wall(SCONCE_REACH / 2, y),
        rotation=along_normal,
    )
    # An open cone hanging from the arm's end, its mouth down at the clock.
    shade = add_mesh_object(
        "Sconce",
        "SconceShade",
        bpy.ops.mesh.primitive_cone_add,
        metal,
        vertices=24,
        radius1=0.24,
        radius2=0.02,
        depth=0.36,
        end_fill_type="NOTHING",
        location=off_wall(SCONCE_REACH, y - 0.16),
    )
    solidify = shade.modifiers.new("thickness", "SOLIDIFY")
    solidify.thickness = 0.012
    bpy.context.view_layer.objects.active = shade
    bpy.ops.object.modifier_apply(modifier=solidify.name)
    add_mesh_object(
        "Sconce",
        "SconceBulb",
        bpy.ops.mesh.primitive_ico_sphere_add,
        bulb,
        subdivisions=2,
        radius=0.07,
        location=off_wall(SCONCE_REACH, y - 0.24),
    )
    end_model_collection()


def by_foam_wall(along, depth):
    """three.js (x, z) `along` the foam wall and `depth` out into the room,
    measured from where the wall meets x + z = 0."""
    return (
        FOAM_WALL / 2 + along * math.sqrt(0.5) + depth * INTO_ROOM[0],
        -FOAM_WALL / 2 + along * math.sqrt(0.5) + depth * INTO_ROOM[1],
    )


def player_material(name, cache={}):
    if name not in cache:
        color = "#DEBD9C" if name == "Table Top" else PLAYER_PARTS[name][1]
        cache[name] = material(prefixed("Player", name), color)
    return cache[name]


def join_and_split(objects, names):
    """Joins `objects` with their transforms applied, then splits the result
    into one object per material, named by `names` (material -> name)."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="MATERIAL")
    bpy.ops.object.mode_set(mode="OBJECT")
    split = {}
    for obj in list(bpy.context.selected_objects):
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.material_slot_remove_unused()
        name = names[unprefixed(obj.material_slots[0].material.name)]
        obj.name = obj.data.name = prefixed("Player", name)
        obj["model"] = "Player"
        split[name] = obj
    return split


def build_player():
    model_collection("Player")
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=GRAMOPHONE)
    imported = [o for o in bpy.data.objects if o not in before]
    for obj in imported:
        for slot in obj.material_slots:
            slot.material = player_material(GRAMOPHONE_MATERIALS[slot.material.name])
    # Square the source up: it turns everything about z by the case's yaw.
    source_yaw = next(o for o in imported if o.name == "Plane.039").matrix_world.to_euler().z
    square = Matrix.Rotation(-source_yaw, 4, "Z")
    for obj in imported:
        obj.matrix_world = square @ obj.matrix_world
    # The crank turns about its arm's own x axis, through the arm's origin,
    # as the old app turned it: the rod into the case lies on that axis and
    # stays still, the arm and handle go round.
    arm = next(o for o in imported if o.name == "Vert.003")
    axis = arm.matrix_world.to_3x3() @ Vector((1, 0, 0))
    assert axis.normalized().dot(Vector((1, 0, 0))) > 0.999, axis
    arm_origin = arm.matrix_world.translation.copy()
    crank = [o for o in imported if o.name in ("Vert.003", "Cylinder.003")]
    body = join_and_split(
        [o for o in imported if o not in crank],
        {name: part for name, (part, _) in PLAYER_PARTS.items()},
    )
    crank = join_and_split(crank, CRANK_PARTS)

    # Pivot on the case's bottom center. The axle point sits where the rod
    # leaves the case, so the bigger crank grows outward from the wall.
    case = [v.co for v in body["PlayerCase"].data.vertices]
    case_max_x = max(v.x for v in case)
    pivot = Vector((
        (min(v.x for v in case) + case_max_x) / 2,
        (min(v.y for v in case) + max(v.y for v in case)) / 2,
        min(v.z for v in case),
    ))
    axle = Vector((case_max_x, arm_origin.y, arm_origin.z))

    x, z = by_foam_wall(STAND_ALONG, STAND_DEPTH)
    place = (
        Matrix.Translation(three_to_blender(x, STAND_TOP_Y, z))
        @ Matrix.Rotation(GRAMOPHONE_YAW, 4, "Z")
        @ Matrix.Scale(GRAMOPHONE_SCALE, 4)
    )
    for obj in body.values():
        obj.data.transform(Matrix.Translation(-pivot))
        obj.matrix_world = place
    for obj in crank.values():
        obj.data.transform(Matrix.Scale(CRANK_SCALE, 4) @ Matrix.Translation(-axle))
        obj.matrix_world = place @ Matrix.Translation(axle - pivot)

    # The stand: a square top on four legs, closed boxes all round.
    top = 0.1
    leg, inset = 0.08, 0.08
    stand = []
    for dx, dy, sx, sy, z0, z1 in [
        (0, 0, STAND_SIDE, STAND_SIDE, STAND_TOP_Y - top, STAND_TOP_Y),
        *[
            (fx * (STAND_SIDE / 2 - inset), fy * (STAND_SIDE / 2 - inset), leg, leg,
             FLOOR_Y, STAND_TOP_Y - top)
            for fx in (-1, 1) for fy in (-1, 1)
        ],
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1)
        box = bpy.context.active_object
        box.scale = (sx, sy, z1 - z0)
        offset = Matrix.Rotation(STAND_YAW, 2) @ Vector((dx, dy))
        centre = three_to_blender(x, (z0 + z1) / 2, z)
        box.location = (centre[0] + offset.x, centre[1] + offset.y, centre[2])
        box.rotation_euler = (0, 0, STAND_YAW)
        box.data.materials.append(player_material("Table Top"))
        stand.append(box)
    join_and_split(stand, {"Table Top": "PlayerStand"})
    end_model_collection()
    print(f"PLAYER at three ({x:.3f}, {STAND_TOP_Y:.3f}, {z:.3f})")


# The phone charging on the desk, on a little stand next to the GoXLR, its
# screen to the room. On touch screens the app lights its screen and makes
# it chapter 2's object (src/components/models/Phone.jsx); on desktop it is
# a prop. Desk units: 1 is about 38 cm (the keyboard is 1.15 long).
DESK_TOP = 3.11
PHONE_X, PHONE_Z = -4.19, 0.56  # three.js, between the GoXLR, the keyboard and the mug
PHONE_TILT = math.radians(18)  # leaning back from upright, on the stand
PHONE_W, PHONE_H, PHONE_D = 0.19, 0.39, 0.022
PHONE_TO_EDGE = 1.09  # from the phone back to the desk's back edge
STAND_W, STAND_D, STAND_T = 0.17, 0.16, 0.025
# Turned like the left monitor, whose screen faces three.js (0.891, 0.453)
# in x and z: on desktop it stays a quiet prop, and on touch screens
# chapter 2's camera looks at it as the desk view looks at that monitor.
PHONE_YAW = math.radians(63)


def build_phone():
    model_collection("Phone")
    body_mat = material(prefixed("Phone", "Phone Body"), "#1C1D24", 0.4, 0.2)
    screen_mat = material(prefixed("Phone", "Phone Screen"), "#34405F", 0.15)
    stand_mat = material(prefixed("Phone", "Phone Stand"), "#8C8FA0", 0.5, 0.4)
    cable_mat = material(prefixed("Phone", "Phone Cable"), "#E7E7E7", 0.6)

    # Built facing Blender's -Y (three.js +z), centered on the origin at
    # desk height, then turned and moved into place as one.
    parts = []
    parts.append(
        add_mesh_object(
            "Phone",
            "PhoneStandBase",
            bpy.ops.mesh.primitive_cube_add,
            stand_mat,
            size=1,
            location=(0, 0, STAND_T / 2),
            scale=(STAND_W, STAND_D, STAND_T),
        )
    )
    # The lip in front that the phone's foot rests against.
    parts.append(
        add_mesh_object(
            "Phone",
            "PhoneStandLip",
            bpy.ops.mesh.primitive_cube_add,
            stand_mat,
            size=1,
            location=(0, -STAND_D / 2 + 0.012, STAND_T + 0.015),
            scale=(STAND_W, 0.024, 0.03),
        )
    )
    # The phone leans back on the stand, its foot on the base by the lip.
    foot = Vector((0, -STAND_D / 2 + 0.024 + PHONE_D / 2, STAND_T))
    up = Vector((0, math.sin(PHONE_TILT), math.cos(PHONE_TILT)))
    center = foot + up * (PHONE_H / 2)
    lean = (-PHONE_TILT, 0, 0)
    body = add_mesh_object(
        "Phone",
        "PhoneBody",
        bpy.ops.mesh.primitive_cube_add,
        body_mat,
        size=1,
        location=center,
        rotation=lean,
        scale=(PHONE_W, PHONE_D, PHONE_H),
    )
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = body.modifiers.new("corners", "BEVEL")
    bevel.width = 0.018
    bevel.segments = 2
    bevel.limit_method = "ANGLE"
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    parts.append(body)
    # The screen, a sheet just off the front face, inside the bezel.
    front = Vector((0, -math.cos(PHONE_TILT), math.sin(PHONE_TILT)))
    screen = add_mesh_object(
        "Phone",
        "PhoneScreen",
        bpy.ops.mesh.primitive_plane_add,
        screen_mat,
        size=1,
        location=center + front * (PHONE_D / 2 + 0.001),
        rotation=(math.pi / 2 - PHONE_TILT, 0, 0),
    )
    # The plane operator ignores a scale argument.
    screen.scale = (PHONE_W - 0.03, PHONE_H - 0.05, 1)
    parts.append(screen)
    # The back rest the phone leans on.
    rest_center = center - front * (PHONE_D / 2 + 0.008) - up * 0.06
    parts.append(
        add_mesh_object(
            "Phone",
            "PhoneStandRest",
            bpy.ops.mesh.primitive_cube_add,
            stand_mat,
            size=1,
            location=rest_center,
            rotation=lean,
            scale=(STAND_W * 0.7, 0.016, PHONE_H * 0.55),
        )
    )
    # The charging cable, from the back of the stand along the desk (under
    # the monitors' bar) and over its back edge, PHONE_TO_EDGE behind.
    curve = bpy.data.curves.new(prefixed("Phone", "PhoneCable"), "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.008
    curve.bevel_resolution = 1
    curve.resolution_u = 4
    spline = curve.splines.new("BEZIER")
    edge = PHONE_TO_EDGE
    points = [
        (0, STAND_D / 2, 0.01),
        (0.04, 0.35, 0.008),
        (-0.03, 0.7, 0.008),
        (0, edge - 0.06, 0.008),
        (0, edge + 0.02, -0.02),
        (0, edge + 0.03, -0.25),
        (0.02, edge + 0.02, -0.6),
    ]
    spline.bezier_points.add(len(points) - 1)
    for bp, co in zip(spline.bezier_points, points):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    cable = bpy.data.objects.new(prefixed("Phone", "PhoneCable"), curve)
    bpy.context.collection.objects.link(cable)
    cable.data.materials.append(cable_mat)
    bpy.ops.object.select_all(action="DESELECT")
    cable.select_set(True)
    bpy.context.view_layer.objects.active = cable
    bpy.ops.object.convert(target="MESH")
    cable = bpy.context.active_object
    cable.name = cable.data.name = prefixed("Phone", "PhoneCable")
    cable["model"] = "Phone"
    parts.append(cable)

    # The parts' own transforms reach matrix_world only after an update.
    bpy.context.view_layer.update()
    place = Matrix.Translation(
        Vector(three_to_blender(PHONE_X, DESK_TOP, PHONE_Z))
    ) @ Matrix.Rotation(PHONE_YAW, 4, "Z")
    for part in parts:
        part.matrix_world = place @ part.matrix_world
    end_model_collection()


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

    small = bpy.data.lights.new("Small Lamp Bulb", "POINT")
    small.color = hex_rgb("#FFC98A")
    small.energy = 50
    small.shadow_soft_size = 0.05
    small_obj = bpy.data.objects.new("Small Lamp Bulb", small)
    small_obj.location = three_to_blender(
        SMALL_LAMP_X, (SMALL_SHADE_BOTTOM + SMALL_SHADE_TOP) / 2, SMALL_LAMP_Z
    )
    night.objects.link(small_obj)

    # The sconce's bulb, aimed at the clock below it (center, three.js:
    # -5.563, 7.177, 0.288): only the clock, the purifier has its own lamp.
    spot = bpy.data.lights.new("Sconce Spot", "SPOT")
    spot.color = hex_rgb("#FFE0B5")
    spot.energy = 60
    spot.spot_size = math.radians(70)
    spot.spot_blend = 0.6
    spot.shadow_soft_size = 0.05
    spot_obj = bpy.data.objects.new("Sconce Spot", spot)
    spot_obj.location = off_wall(SCONCE_REACH, SCONCE_WALL[1] - 0.3)
    # Blender spots shine along their -Z.
    aim = Vector(three_to_blender(-5.563, 7.177, 0.288)) - spot_obj.location
    spot_obj.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()
    night.objects.link(spot_obj)

    # The tree's warm glow, in front of it so the branches don't swallow it.
    # Only the Christmas night bake shows it (bake_lightmaps.py).
    tree_lights = light_collection("Tree Lights")
    glow = bpy.data.lights.new("Tree Glow", "POINT")
    glow.color = hex_rgb("#FFD9A0")
    glow.energy = 120
    glow.shadow_soft_size = 0.6
    glow_obj = bpy.data.objects.new("Tree Glow", glow)
    glow_obj.location = three_to_blender(
        TREE_X + INTO_ROOM[0] * 1.0, FLOOR_Y + 1.8, TREE_Z + INTO_ROOM[1] * 1.0
    )
    tree_lights.objects.link(glow_obj)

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


def leave_moving_parts_out():
    """The clock's hands turn with the visitor's time and the gramophone's
    crank turns while it plays, so the bake must not cast their shadows on
    the clock face, the case or the stand where they stood at bake time, nor
    bake their own light, which would turn with them. The app draws them
    unlit instead (src/components/models/Clock.jsx, Player.jsx)."""
    for model, name in (
        ("Clock", "HourHand"),
        ("Clock", "MinuteHand"),
        ("Player", "PlayerCrankArm"),
        ("Player", "PlayerCrankHandle"),
    ):
        part = bpy.data.objects[prefixed(model, name)]
        part.hide_render = True
        part["no_bake"] = True


# The gadgets on the desk (GoXLR, stream deck, keyboards) are slanted
# sheets with nothing under their sides: seen from the side, as the Two
# Worlds view does, the desk shows through. Their open outlines rest on the
# desk top, in Blender z between these heights, and rise no higher than
# MAX_RISE: the statue's open seam starts on the desk too, and walls dropped
# from it stand behind it.
DESK_TOP_Z = (3.10, 3.115)
MAX_RISE = 0.5
CLOSED_SIDE = "closed_side"


def desk_gadget_outlines(bm, world):
    """The open outlines resting on the desk: loops of boundary edges whose
    lowest point is on the desk top and which rise above it."""
    boundary = [e for e in bm.edges if e.is_boundary]
    neighbours = {}
    for edge in boundary:
        a, b = edge.verts
        neighbours.setdefault(a, []).append(b)
        neighbours.setdefault(b, []).append(a)
    seen, outlines = set(), []
    for start in neighbours:
        if start in seen:
            continue
        stack, loop = [start], []
        while stack:
            vert = stack.pop()
            if vert in seen:
                continue
            seen.add(vert)
            loop.append(vert)
            stack.extend(neighbours[vert])
        heights = [(world @ v.co).z for v in loop]
        low = min(heights)
        rise = max(heights) - low
        if DESK_TOP_Z[0] <= low <= DESK_TOP_Z[1] and 0.02 < rise <= MAX_RISE:
            outlines.append((set(loop), low))
    return outlines


def close_on_desk(obj):
    """Drops a wall from every raised edge of the gadgets' open outlines to
    the desk: the end triangles and the back of each slanted sheet. Their
    undersides stay open, flat on the desk where nobody sees them."""
    bm = bmesh.from_edit_mesh(obj.data)
    added = bm.faces.layers.int.get(CLOSED_SIDE) or bm.faces.layers.int.new(
        CLOSED_SIDE
    )
    world = obj.matrix_world
    local = world.inverted()
    walls = 0
    for loop, low in desk_gadget_outlines(bm, world):
        below = {}

        def on_desk(vert):
            point = world @ vert.co
            if point.z - low < 1e-4:
                return vert
            if vert not in below:
                point.z = low
                below[vert] = bm.verts.new(local @ point)
            return below[vert]

        edges = [e for e in bm.edges if e.is_boundary and e.verts[0] in loop]
        for edge in edges:
            face = edge.link_faces[0]
            # Wind the wall against its neighbour, so it faces out with it.
            corner = next(c for c in face.loops if c.edge == edge)
            a, b = corner.vert, corner.link_loop_next.vert
            ring = [b, a, on_desk(a), on_desk(b)]
            ring = [v for i, v in enumerate(ring) if v not in ring[:i]]
            if len(ring) < 3:
                continue
            wall = bm.faces.new(ring)
            wall.material_index = face.material_index
            wall[added] = 1
            walls += 1
    bmesh.update_edit_mesh(obj.data)
    print(f"CLOSE {obj.name}: {walls} walls")


# The desk's legs and feet came in twice over: the same surfaces in two
# different triangulations, sharing vertices. Drawn twice, they fight in
# the depth buffer and flicker as the room turns with the mouse, and the
# bake shades one copy with the other (black wedges on the feet). Below
# this Blender height, under the desk top.
LEGS_TOP_Z = 3.05


def flatten_doubled_legs(obj):
    """Rebuilds each flat patch of the legs and feet that is covered twice
    (its triangles add up to more than its outline) as one face spanning
    that outline. Every such patch here is convex: a side, a top, a slope."""
    from mathutils.geometry import convex_hull_2d

    bm = bmesh.from_edit_mesh(obj.data)
    world = obj.matrix_world
    rotation = world.to_3x3()
    below = [
        f
        for f in bm.faces
        if all((world @ v.co).z < LEGS_TOP_Z for v in f.verts)
        and f.calc_area() > 1e-9
    ]
    planes = {}
    for face in below:
        normal = (rotation @ face.normal).normalized()
        point = world @ face.verts[0].co
        key = (*(round(c, 3) for c in normal), round(normal.dot(point), 4))
        planes.setdefault(key, []).append(face)

    rebuilt = 0
    for faces in planes.values():
        # Patches of one plane that touch each other.
        groups = []
        for face in faces:
            touching = [g for g in groups if any(set(face.verts) & set(f.verts) for f in g)]
            merged = [face]
            for group in touching:
                merged += group
                groups.remove(group)
            groups.append(merged)
        for group in groups:
            if len(group) < 2:
                continue
            normal = group[0].normal
            axis_u = (group[0].verts[1].co - group[0].verts[0].co).normalized()
            axis_v = normal.cross(axis_u)
            verts = list({v for f in group for v in f.verts})
            flat = [(v.co.dot(axis_u), v.co.dot(axis_v)) for v in verts]
            hull = [verts[i] for i in convex_hull_2d(flat)]
            outline = sum(
                flat_a[0] * flat_b[1] - flat_b[0] * flat_a[1]
                for flat_a, flat_b in zip(
                    [(v.co.dot(axis_u), v.co.dot(axis_v)) for v in hull],
                    [(v.co.dot(axis_u), v.co.dot(axis_v)) for v in hull[1:] + hull[:1]],
                )
            ) / 2
            covered = sum(f.calc_area() for f in group)
            if len(hull) < 3 or covered <= abs(outline) * 1.02:
                continue
            material, smooth = group[0].material_index, group[0].smooth
            bmesh.ops.delete(bm, geom=group, context="FACES_ONLY")
            new = bm.faces.new(hull)
            if new.normal.dot(normal) < 0:
                new.normal_flip()
            new.material_index, new.smooth = material, smooth
            rebuilt += 1
    bmesh.update_edit_mesh(obj.data)
    print(f"FLATTEN {obj.name}: {rebuilt} doubled patches")


def face_closed_sides_out(obj):
    """Gives the added walls flat normals: the imported custom normals know
    nothing of them, and the bake shades by normals."""
    mesh = obj.data
    layer = mesh.attributes.get(CLOSED_SIDE)
    if layer is None:
        return
    normals = [n.vector.copy() for n in mesh.corner_normals]
    for poly, flag in zip(mesh.polygons, layer.data):
        if flag.value:
            for index in poly.loop_indices:
                normals[index] = poly.normal.copy()
    mesh.normals_split_custom_set(normals)
    mesh.attributes.remove(layer)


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
    # glTF stores a mesh split at every seam of its colors and normals, so
    # an imported curtain is thousands of loose strips, each unwrapped into
    # an island thinner than a lightmap pixel that bakes black. Welding the
    # shared vertices lets the unwrap keep whole surfaces together; the
    # export splits them again where the per-corner data differs. Marking
    # the welded edges whose normals differed as sharp keeps faceted models,
    # like the statue on the desk, faceted: without it the weld averages
    # their normals and the bake shades them smooth, as if melted.
    bpy.ops.mesh.remove_doubles(threshold=1e-5, use_sharp_edge_from_normals=True)
    if model == "Table":
        for obj in meshes:
            close_on_desk(obj)
            flatten_doubled_legs(obj)
        bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(66), island_margin=margin, scale_to_bounds=False
    )
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    if model == "Table":
        for obj in meshes:
            face_closed_sides_out(obj)
    print(f"UNWRAP {model}: {len(meshes)} meshes")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name in MODELS:
        if name not in GENERATED:
            import_model(name)
    remove_microphone()
    join_curtain_rod()
    whiten_purifier_disc()
    build_lamp()
    build_tree()
    build_sconce()
    build_player()
    build_phone()
    leave_moving_parts_out()
    build_lights()
    for name, size in MODELS.items():
        unwrap(name, size)
    bpy.ops.wm.save_as_mainfile(filepath=BAKE_BLEND)
    print("BUILD OK", BAKE_BLEND)


if __name__ == "__main__":
    main()
