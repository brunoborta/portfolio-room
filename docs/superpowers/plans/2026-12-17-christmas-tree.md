# Christmas Tree Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** From 1 December to 15 January the room shows a lit Christmas tree in place of the bike, with its own baked lightmaps; the rest of the year it shows the bike.

**Architecture:** `yarn bake` builds the tree next to the bike in `bake.blend` and bakes two lightmap sets from the same UVs: `normal` (bike, tree hidden) into `public/lightmaps/`, and `christmas` (tree, bike hidden) into `public/lightmaps/christmas/`. At runtime `src/lighting/season.js` picks the set once at load. `Apartment` renders either `<Tree />` or `<Bike />`, and `useLightmappedMaterials` loads from the chosen folder.

**Tech Stack:** Blender 5.2 Python (bpy), React 19, R3F 9, drei 10, three 0.187, Vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-17-christmas-tree-design.md`

## Global Constraints

- No new npm dependencies and no version changes.
- Never write to anything in `C:\Users\khali\Documents\Blender\Room`.
- Commits carry no AI attribution. Do not push.
- Season window: 1 Dec 00:00 to 15 Jan 23:59:59, visitor's local time.
- Bulbs `#FFD9A0`. Ornaments `#F2D16B`, `#2D3671` and `#A99CC8`. Star `#F2D16B`.
- Total lightmaps (both sets) at most 3 MB.

## Review Focus

- The year boundary: 31 Dec and 1 Jan are both Christmas, and 16 Jan is not. Pinned in Task 1.
- The Christmas set must not download `Bike.gltf`, and the normal set must not download `Tree.gltf`. Checked in Task 3 with the network panel.
- A bad `?season=` value falls back to the date rather than breaking. Pinned in Task 1.
- Both sets share one UV layout: they must be baked in one run from one `bake.blend`, never by rebuilding in between. Enforced in Task 2.
- A double theme switch with the tree twinkling ends in the right theme. Checked in Task 3.

---

### Task 1: Season selection

**Files:**
- Create: `src/lighting/season.js`
- Test: `src/lighting/season.test.js`

**Interfaces:**
- Produces:
  - `isChristmas(date: Date) => boolean`
  - `pickSeason(date: Date, search: string) => "christmas" | "normal"`
  - `SEASON` (computed once from `new Date()` and `window.location.search`)
  - `lightmapUrl(model: string, theme: "day" | "night", season = SEASON) => string`

- [ ] **Step 1: Write the failing tests.**
  - `isChristmas` is false on 30 Nov 23:59. It is true on 1 Dec 00:00, 25 Dec, 31 Dec 23:59, 1 Jan 00:00 and 15 Jan 23:59. It is false on 16 Jan 00:00 and on 10 Jul.
  - `pickSeason(new Date(2026, 6, 10), "?season=christmas")` is `"christmas"`.
  - `pickSeason(new Date(2026, 11, 25), "?season=normal")` is `"normal"`.
  - `pickSeason(new Date(2026, 11, 25), "?season=banana")` is `"christmas"`.
  - `lightmapUrl("Room", "night", "christmas")` is `"/lightmaps/christmas/Room-night.webp"`.
  - `lightmapUrl("Room", "day", "normal")` is `"/lightmaps/Room-day.webp"`.
- [ ] **Step 2: Run `yarn vitest run src/lighting/season.test.js`.** Expected: FAIL, because the module is missing.
- [ ] **Step 3: Implement `season.js`.** Use local-time `getMonth()` and `getDate()`.
- [ ] **Step 4: Run the tests again.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: pick the Christmas season from the date`.

### Task 2: Tree and two lightmap sets in the bake

**Files:**
- Modify: `tools/blender/common.py`: add `"Tree": 512` to `MODELS`, and add `SETS = {"normal": LIGHTMAPS_DIR, "christmas": os.path.join(LIGHTMAPS_DIR, "christmas")}` and `SET_HIDES = {"normal": "Tree", "christmas": "Bike"}`.
- Modify: `tools/blender/build_bake_scene.py`: add `build_tree()`, the tree's night light and its emitters.
- Modify: `tools/blender/bake_lightmaps.py`: add the `--sets normal,christmas` option.
- Modify: `tools/blender/export_uv2.py`: export `Tree` (it is new, like `Lamp`; no existing file to compare against).

**Interfaces:**
- Consumes: `build_lamp` helpers (`material`, `add_mesh_object`, `obj["model"]`), `three_to_blender` and `FLOOR_Y`.
- Produces:
  - `public/models/Tree.gltf` with the materials `Tree Branches`, `Tree Trunk`, `Tree Star`, `Ornament Yellow`, `Ornament Navy`, `Ornament Lilac` and `Tree Bulbs`.
  - All bulbs are in one mesh named `TreeBulbs`, which uses `Tree Bulbs`. Its `COLOR_0` attribute holds one random value per bulb in R, the twinkle phase, the same on every vertex of the bulb.
  - `public/lightmaps/christmas/<Model>-{day,night}.webp` for every model except `Bike`.
  - `public/lightmaps/<Model>-{day,night}.webp` for every model except `Tree`.

- [ ] **Step 1: Write `build_tree()`.**
  - The tree stands on `FLOOR_Y` under the bike's footprint, centered near three (3.0, -0.6) against the foam wall. Its top stays below the lowest foam panel.
  - Branches are 3–4 stacked faceted cones; the trunk is a short cylinder; the star is at the top.
  - It has about 14 ornaments and about 40 bulbs on a spiral.
  - The tree gets `obj["model"] = "Tree"`, in its own `Tree` collection.
- [ ] **Step 2: Add the night lights.**
  - Add `("Tree", "Tree Bulbs"): ("#FFD9A0", 8)` to `NIGHT_EMITTERS`.
  - Add a `Tree Glow` point light (`#FFD9A0`, start at 120 W) inside the tree, in a `Tree Lights` collection.
  - `set_theme` must not touch `Tree Lights`; the set switch controls it.
- [ ] **Step 3: Add `--sets` to the bake.**
  - For each set, `hide_render` that set's `SET_HIDES` model collection and, for `normal`, the `Tree Lights` collection. Then bake each theme for every model except the hidden one, into `SETS[set]`.
  - The default is both sets in one run.
- [ ] **Step 4: Run `yarn bake --samples 128`.**
  - Expected: `BAKE OK` and `EXPORT OK`, with 40 `BAKED` lines (20 per set) and `EXPORTED Tree`.
  - The existing models' structure check passes.
- [ ] **Step 5: Read `public/lightmaps/christmas/Room-night.webp`** with the Read tool. Expected: a warm pool of light in the tree corner.
- [ ] **Step 6: Commit** `build: bake a Christmas tree and a second lightmap set`.
  - Commit the tools only. The baked files go with Task 3.

### Task 3: Runtime tree, season loading and twinkle

**Files:**
- Create: `src/components/models/Tree.jsx`
- Modify:
  - `src/lighting/useLightmappedMaterials.js`: load through `lightmapUrl`.
  - `src/lighting/lightmaps.js`: add `"Tree"` to `MODELS`; add `applyTwinkle(material)` and a shared `twinkleTime = { value: 0 }`.
  - `src/lighting/roomMaterials.js`: add colors for the 7 tree materials and `MATERIAL_GLOW["Tree Bulbs"] = "#FFD9A0"`.
  - `src/components/Apartment.jsx`: render `{SEASON === "christmas" ? <Tree /> : <Bike />}`.
- Test: `src/lighting/lightmaps.test.js`, `src/lighting/roomMaterials.test.js` (the existing per-model test then covers `Tree`).

**Interfaces:**
- Consumes: `SEASON` and `lightmapUrl` (Task 1), and `Tree.gltf` with `TreeBulbs` `COLOR_0` (Task 2).
- Produces: `applyTwinkle(material) => material`.
  - Its patched shader multiplies the glow term by `0.7 + 0.3 * sin(uTime * 2.0 + vColor.r * 6.2832)`.
  - It does not tint the base color with the vertex color.

- [ ] **Step 1: Write the failing tests.**
  - `roomMaterials`: every `Tree.gltf` material has a color in both themes (the existing `it.each(MODELS)` covers it once `Tree` is in `MODELS`).
  - `applyTwinkle`: after `onBeforeCompile` on a stub shader, `uniforms.uTime === twinkleTime`, and the fragment shader contains `sin(uTime`.
- [ ] **Step 2: Run `yarn vitest run src/lighting`.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `Tree.jsx` follows `Lamp.jsx`. It uses `useFrame` to advance `twinkleTime.value`. `TreeBulbs` uses `applyTwinkle(materials["Tree Bulbs"])`.
  - `applyTwinkle` must chain the existing `onBeforeCompile` from `applyLightmap` and extend `customProgramCacheKey`.
- [ ] **Step 4: Run `yarn lint && yarn test && yarn build`.** Expected: all pass.
- [ ] **Step 5: Do the browser check at localhost:5174.**
  - With no query, it is December, so the scene shows the tree; check both themes. The bulbs twinkle only at night.
  - In the network panel, there is no `Bike.gltf` and no `/lightmaps/Room-`.
  - With `?season=normal`, the bike is back, and there is no `Tree.gltf` and no `christmas/`.
  - A double theme switch works. The console shows no errors.
- [ ] **Step 6: Run the final bake with `yarn bake`** (1024 samples, both sets). Check the total size of `public/lightmaps` is at most 3 MB.
- [ ] **Step 7: Capture both themes in both sets for Bruno.**
- [ ] **Step 8: Commit** `feat: show a Christmas tree instead of the bike during the holidays`.
  - Include the code, `Tree.gltf`, the re-exported glTFs and both lightmap sets.
