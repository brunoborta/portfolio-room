# Room lighting: baked day and night lightmaps

## Intent

The dark theme looks empty: the room is lit by one tinted directional light
and an ambient light, and the two desk light panels are one-sided planes
that look transparent from behind. Bruno wants the room to have real lamps
at night and to match the new palette in both themes.

He chose the hybrid approach: Blender bakes only the light (a day lightmap
and a night lightmap). The color of every surface stays a material color set
in code, so the palette can keep changing without a new bake.

## Goals

- Soft, believable light in both themes: bounce light, contact shadows, and
  the glow of lamps on nearby surfaces.
- At night, the room is lit by its own lamps.
- Material colors live in one JS file, picked to sit with `src/themes.js`.
- Switching themes crossfades the two lightmaps, keeping the current
  flicker as the lamps come on.
- The bake can be redone with one command whenever the model changes.

## Non-goals

- No free camera. The camera keeps its fixed places, so the outside of the
  walls can stay open.
- No changes to the BortaOS screens, the camera rig, or navigation.
- No new 3D models beyond a simple lamp.

## Anti-goals

- Colors locked inside textures (that is approach B, rejected).
- A page that is noticeably heavier to download or slower to render than
  today.
- Editing Bruno's `room.blend`.

## Approaches

| | How | Trade-off |
|---|---|---|
| A. Real-time only | Add practical lights; recolor in code | Cheap, but flat look; every shadowed light costs per frame |
| B. Full bake | Recolor in Blender; bake color and light | Best look, but every color change needs a rebake, and textures must be large to keep color detail sharp |
| **C. Hybrid (chosen)** | Bake light only; colors from code | Close to B's look, palette stays live, and lightmaps can be small since light is smooth |

Bruno picked C because the palette is still moving. B and C have the same
one-time cost: a second, non-overlapping UV map on every baked object.

## Decisions

### Source of truth: the repo's glTFs, rebuilt by script

The repo's glTFs match the exports in `Documents/Blender/Room/Models-Room-Finally`.
`room.blend` is the closest working file, but its node names differ from
what the components use (`Cube002_16`, `Vert003`, …), so re-exporting from
it would break the components.

A Python script, run headless in Blender 5.2, builds the bake scene each
time from the repo's glTFs:

- `tools/blender/build_bake_scene.py`: imports the models, adds the lamps
  and light setup, generates lightmap UVs, and saves
  `tools/blender/bake.blend`. The .blend is gitignored, since it is rebuilt
  each time.
- `tools/blender/bake_lightmaps.py`: bakes day and night for each model,
  denoises, and writes `public/lightmaps/<model>-{day,night}.webp`.
- `tools/blender/export_uv2.py`: writes the glTFs back out with
  `TEXCOORD_1` added. Node, mesh, and material names are kept, so the
  gltfjsx components keep working.
- `yarn bake`: runs all three. The Blender path comes from `BLENDER_PATH`,
  with the default install path as fallback.

Risk: the importer and exporter round trip can rename nodes or regroup
primitives. A check compares node, mesh, and material names before and
after. If anything changed, the affected component is regenerated with
gltfjsx, and its hand edits are carried over: refs, handlers, `Screens`,
`CristoTarget`.

*My call:* `room.blend` is never opened for writing. If Bruno later edits
geometry in his own file, he exports the glTF as before and reruns
`yarn bake`.

### Model fixes (applied by the build script)

- Remove the outside contact area: `Contact.gltf` and its component, plus
  `Envelope.gltf`, `envelope.glb`, `Envelope.jsx`, the unused
  `Support*.gltf` files, and `useEmailSuccess`.
- Desk light panels (`Light` material in `Table`): close them into thin
  slabs, or mark them double-sided, so they no longer look transparent
  from behind. They become emissive surfaces in the night bake.
- Wall outer faces stay open, since no camera place sees them.

### Lights in the bake

Day:
- Sun through the window, warm white, with soft shadows.
- A sky dome for fill.
- Monitors off.

Night, *my call* on the mood:
- Moonlight through the window: cool, `#5D71BF`, matching the current dark
  light tint, and dim.
- The two desk light panels: warm `#FBFF4D`, the color already used.
- Monitor glow: cool, low.
- **One new floor lamp** in the free corner between the record player and
  the bike. This is the "abajur", and the main fill at night.
  - Tall, about window height. A fabric drum or cone shade sits on a thin
    dark metal pole with a round base. Bruno approved this shape. It is
    built in the script.
  - A warm light inside makes the shade glow.
  - Not a torchiere: with no ceiling, uplight would be lost.
- The record player stays unlit.

### Lightmap layout

- One lightmap pair per model.
  - Room: 2048 px.
  - Table: 1024 px.
  - Chair, Bike, Drawer, Purifier, Trash, Player and Clock: 512 px each.
- UVs: Blender's Lightmap Pack, with a margin wide enough to stop bleeding.
- Encoding: 8-bit WebP. Values are scaled into range in the bake and scaled
  back with `lightMapIntensity`, so lamp hotspots above 1.0 don't clip.
- Budget: under 3 MB for all lightmaps together. If it goes over, lower
  the small models to 256 px.

### Runtime (three.js)

- `src/components/models/roomMaterials.js`: a `MATERIAL_COLORS` map from
  material name to hex, the single place for the room's palette.
  - It starts from the current glTF colors, nudged to sit with
    `themes.js`.
  - Each entry may also set per-theme colors.
- A `useLightmappedMaterials(model)` hook gives each model
  `MeshBasicMaterial`s with:
  - `color` from the map,
  - `lightMap` set to the day texture,
  - a shader patch (`onBeforeCompile`) that mixes in the night texture by a
    `uNight` uniform, 0 to 1.
- The theme switch animates `uNight` with GSAP. The existing flicker
  timeline moves from the spotlights' intensity onto `uNight`.
- Removed: the directional light, the ambient light, the two table
  spotlights, real-time shadows (`shadows` off on the Canvas and the
  meshes), and the leva folders for those lights.
- Emissive surfaces (desk panels, lamp shade) use their own color in the
  night mix, so they glow without bloom.
- Moving parts: the chair spin, the record player crank, and the clock
  hands use their own baked lightmaps and move with them.
  - The chair's light turns with it during its one-second spin. *My call:*
    acceptable.

### Verification

- Unit tests:
  - `MATERIAL_COLORS` covers every material name in the shipped glTFs
    (the test reads the glTF JSON).
  - The night mix uniform goes 0→1 on dark and 1→0 on light.
- Script check: after `yarn bake`, every baked mesh has `TEXCOORD_1`, and
  every model has both lightmaps.
- In the browser:
  - each camera place, in both themes;
  - the theme switch;
  - no console errors;
  - frame time no worse than today.
- Renders of each place in both themes go to Bruno for approval of the
  look before the final commit.

## Left to the builder

- Exact lamp intensities and sample counts. Tune by rendering, aiming for a
  readable room at night with no blown-out hotspots.
- Exact color nudges in `MATERIAL_COLORS`.
- Whether WebP or KTX2 wins on size. Default to WebP unless KTX2 is clearly
  smaller with no visible loss.
