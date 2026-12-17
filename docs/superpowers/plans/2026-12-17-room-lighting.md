# Room Lighting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Light the room with a baked day lightmap and a baked night
lightmap (with a new tall floor lamp), keep surface colors in code, and
crossfade the lightmaps on theme switch.

**Architecture:**
- Headless Blender 5.2 scripts in `tools/blender/` do three things:
  - rebuild a bake scene from the repo's glTFs;
  - bake light-only day and night maps;
  - write the glTFs back with a second UV set.
- At runtime, every model swaps its glTF materials for `MeshBasicMaterial`s:
  - the color comes from `roomMaterials.js`;
  - the light comes from a patched `lightMap` that mixes day and night by
    one shared `uNight` uniform, animated on theme change.

**Tech Stack:** Blender 5.2 (Cycles, GPU: RTX 4070 Ti), Python, three 0.187,
R3F 9, GSAP 3.15, Vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-17-room-lighting-design.md`

## Global Constraints

- Never write to `C:\Users\khali\Documents\Blender\Room\room.blend` or to
  any other file in that folder.
- No library version changes. No new npm dependencies.
- No AI attribution in commits.
- Lightmaps total under 3 MB in `public/lightmaps/`.
- Keep the glTF node, mesh, and material names. Components reference them,
  for example `Cube002_16`, `Cube002_1`, `Vert003`.
- Night palette anchors:
  - moonlight `#5D71BF`;
  - desk panels `#FBFF4D`;
  - the floor lamp warm, around 2700 K.

## Review Focus

1. **Lightmap seams and bleeding on the foam panels and the keyboard.**
   Expect no dark or bright fringes at UV island borders. This is checked
   by eye at the desk and os places.
2. **Theme switch mid-flicker.** Toggling the theme twice quickly must end
   at the final theme, with no stuck half-mix. A unit test covers it.
3. **A material missing from `MATERIAL_COLORS`.** This must fail a test,
   never render black. A unit test reads the glTFs.
4. **A glTF round trip that renames a node a component uses.** The export
   script must fail loudly, not ship a model with missing meshes.
5. **The Html screens, Cristo target and click targets after the material
   swap.** The meshes still raycast, and `CristoTarget` stays invisible.
   This is checked in the browser.

---

### Task 1: Remove the outside contact area

**Files:**
- Delete:
  - `src/components/models/Contact.jsx`
  - `src/components/models/Envelope.jsx`
  - `public/models/Contact.gltf`
  - `public/models/Envelope.gltf`
  - `public/models/envelope.glb`
  - `public/models/Support{Floor,Flower,Lamp,Mail}.gltf`
  - the `useEmailSuccess` hook and its export, wherever it lives
- Modify: `src/components/Apartment.jsx` (drop `<Contact />` and its import)

- [ ] Step 1: Delete the files and their references. `grep -rn "Contact\b\|Envelope\|useEmailSuccess\|Support" src`
  must show only BortaOS's `ContactMe`.
- [ ] Step 2: Check. Run `yarn lint && yarn test && yarn build`; all three must pass.
- [ ] Step 3: Commit: `feat: remove the outside contact area`.

### Task 2: Bake pipeline

**Files:**
- Create:
  - `tools/blender/build_bake_scene.py`
  - `tools/blender/bake_lightmaps.py`
  - `tools/blender/export_uv2.py`
  - `tools/blender/models.py` (shared model list and sizes)
  - `tools/blender/run.mjs`
- Modify:
  - `package.json` (script `"bake": "node tools/blender/run.mjs"`)
  - `.gitignore` (`tools/blender/*.blend`, `tools/blender/out/`)
- Output:
  - `public/lightmaps/<Model>-day.webp` and `public/lightmaps/<Model>-night.webp`
  - the glTFs in `public/models/`, rewritten with `TEXCOORD_1`

**Interfaces:**
- `models.py`: `MODELS = {"Room": 2048, "Table": 1024, "Chair": 512, "Clock": 512, "Bike": 512, "Drawer": 512, "Purifier": 512, "Trash": 512, "Player": 512}`.
- `run.mjs`:
  - finds Blender from `BLENDER_PATH`, falling back to
    `C:/Program Files/Blender Foundation/Blender 5.2/blender.exe`;
  - runs the three scripts in order and exits non-zero on any failure.
- Lightmap encoding:
  - each stored value is the light value × `1 / LIGHTMAP_SCALE`, with
    `LIGHTMAP_SCALE = 2`;
  - the runtime multiplies by the same constant, exported from
    `src/lighting/lightmaps.js` (Task 3).

- [ ] Step 1: `build_bake_scene.py`.
  - Import each model in `MODELS` into its own collection and record
    `names_before`: nodes, meshes, materials.
  - Fix the desk panels: give the `Light` material's meshes a Solidify
    modifier, 0.01, applied.
  - Add the floor lamp.
    - Parts: a round base, a thin pole, and a drum shade. The shade is an
      open cylinder, emissive and warm. Put a point light inside.
    - Size: base to shade top at window-sill-to-top height.
    - Place it in the corner between the record player and the bike.
      Find the corner from the Room bounds and the Player/Bike positions,
      and print the chosen location.
    - Lamp meshes go in a new `Lamp` model with its own lightmap (512).
      Exported as `public/models/Lamp.gltf`.
  - Day lights: a sun through the window and a sky world.
  - Night lights, built as a separate view layer, or as a light-collection
    toggle per bake:
    - a moon sun light `#5D71BF`, dim;
    - an emissive desk panel `#FBFF4D`;
    - monitor emissive, cool and low;
    - the lamp shade emissive plus the point light;
    - a world close to black.
  - Add a `lightmap` UV map to every mesh: Lightmap Pack, one atlas per
    model, margin ≥ 4 px at that model's size.
  - Save `tools/blender/bake.blend`.
- [ ] Step 2: `bake_lightmaps.py`.
  - For each model and each of `day` and `night`:
    - Cycles GPU, bake type DIFFUSE, passes Direct + Indirect, Color off;
    - target is a new float image of the model's size on the `lightmap` UV;
    - denoise with the compositor Denoise node;
    - scale by `1/LIGHTMAP_SCALE`;
    - save WebP at quality 90 to `public/lightmaps/`.
  - Print each file's size and the total.
- [ ] Step 3: `export_uv2.py`. Export each model to `public/models/<Model>.gltf`:
  - separate `.gltf` with embedded buffers, the same format as today;
  - both UV sets, no lights, no cameras.
  - Then re-read each file, compare against `names_before`, and exit 1
    listing any name that changed.
- [ ] Step 4: Run `yarn bake`. Expected:
  - exits 0;
  - 20 WebP files: 10 models × 2, Lamp included;
  - total under 3 MB;
  - every mesh primitive in the shipped glTFs has `TEXCOORD_1`. Check with
    a one-off node script.
- [ ] Step 5: Render a preview of each camera place in both themes in
  Cycles, to look at the bake itself before any runtime work. Save to the
  scratchpad. Look for seams and blown spots, then tune and re-run.
- [ ] Step 6: Commit: `feat: bake day and night lightmaps with a floor lamp`.
  Include the scripts, the lightmaps and the rewritten glTFs.

### Task 3: Runtime lightmapped materials and theme crossfade

**Files:**
- Create:
  - `src/lighting/lightmaps.js`
  - `src/lighting/roomMaterials.js`
  - `src/lighting/useLightmappedMaterials.js`
  - `src/components/models/Lamp.jsx`
- Test:
  - `src/lighting/roomMaterials.test.js`
  - `src/lighting/lightmaps.test.js`
- Modify:
  - every model in `src/components/models/` (Room, Table, Chair, Clock,
    Bike, Drawer, Purifier, Trash, Player);
  - `src/components/Apartment.jsx` (add `<Lamp />`);
  - `src/components/Experience.jsx` (drop `<Lights />`);
  - `src/App.jsx` (Canvas without `shadows`);
  - delete `src/components/Lights.jsx`.
- In `Room.jsx`, remove:
  - the spotlights, their targets and their leva folders;
  - the flicker effect.
- In `Table.jsx`, remove the `lightMaterial`.

**Interfaces:**
- `lightmaps.js`:
  - `LIGHTMAP_SCALE = 2`;
  - `nightMix = { value: 0 }`, one uniform object shared by every material;
  - `applyLightmap(material, dayTex, nightTex)`:
    - sets `material.lightMap = dayTex` and
      `material.lightMapIntensity = LIGHTMAP_SCALE`;
    - patches `onBeforeCompile` so the lightmap sample becomes
      `mix(day, night, uNight)`, with `uNight` bound to `nightMix`;
    - sets `material.customProgramCacheKey` so patched programs aren't
      shared with unpatched ones.
  - `nightTimeline(toNight: boolean): gsap.core.Timeline`:
    - kills any running night timeline first;
    - toward night: flickers `nightMix.value` 0 → 0.3 → 0 → 0.7 → 0 → 1
      over about 0.75 s, the current flicker rhythm;
    - toward day: tweens to 0 over 0.5 s.
- `roomMaterials.js`:
  - `MATERIAL_COLORS: Record<string, string | { light: string, dark: string }>`,
    keyed by glTF material name;
  - `materialColor(name, isLight)` returns a hex and throws on an unknown
    name.
- `useLightmappedMaterials(modelName: string, gltfMaterials)`:
  - returns an object with the same keys holding `MeshBasicMaterial`s;
  - loads both textures with drei `useTexture`, with `flipY = false`,
    `channel = 1`, and `colorSpace` left linear;
  - re-colors when the theme changes;
  - emissive glTF materials (desk `Light`, lamp shade) keep their color
    and add their glow in night only, through the same `uNight`.
- Model components:
  - use `const materials = useLightmappedMaterials("Room", gltf.materials)`;
  - drop `castShadow` and `receiveShadow`.

- [ ] Step 1: Write the failing tests.
  - `roomMaterials.test.js`:
    - read every `public/models/*.gltf` the app loads, via `fs`;
    - for each material name, `expect(() => materialColor(name, true)).not.toThrow()`,
      and the same for `false`;
    - `expect(() => materialColor("Nope", true)).toThrow()`.
  - `lightmaps.test.js`:
    - after `nightTimeline(true).progress(1)`, `nightMix.value` is 1;
    - after `nightTimeline(false).progress(1)`, it is 0;
    - calling `nightTimeline(true)` then `nightTimeline(false)` and
      finishing only the second ends at 0;
    - `applyLightmap` on a `MeshBasicMaterial` sets `lightMap` to the day
      texture and `lightMapIntensity` to 2;
    - its `onBeforeCompile`, run on a fake shader object, adds a `uNight`
      uniform that is the same object as `nightMix`.
- [ ] Step 2: Run `yarn vitest run src/lighting`. It must fail: the modules
  don't exist yet.
- [ ] Step 3: Implement `lightmaps.js`, `roomMaterials.js` and the hook.
  - `MATERIAL_COLORS` starts from the current glTF colors.
  - Nudge them toward `themes.js`:
    - Wall and Floor toward the lilac family;
    - Curtains toward `#2D3671`.
  - Add `Lamp.jsx` with gltfjsx, wire every model, and remove the
    real-time lights and shadows.
- [ ] Step 4: Check. Run `yarn lint && yarn test && yarn build`; all must
  pass.
- [ ] Step 5: Browser check on the dev server.
  - Walk room → desk → os → text → twoWorlds in both themes, and toggle
    the theme twice quickly.
  - Click the monitors and the Cristo.
  - Expect no console errors, the screens and clicks working, and the
    frame time no worse than before (compare `#debug` Perf).
- [ ] Step 6: Commit: `feat: light the room with baked lightmaps that crossfade between themes`.

### Task 4: Tune the look with Bruno

- [ ] Step 1: Capture every camera place in both themes from the browser,
  and send the captures to Bruno.
- [ ] Step 2: Apply his notes.
  - Color notes go to `roomMaterials.js`: no rebake.
  - Light notes go to the lamp and light values in `build_bake_scene.py`,
    then `yarn bake` again.
- [ ] Step 3: Run the checks again and commit:
  `fix: tune room colors and lights after review`.
