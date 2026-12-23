# Room source .blend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One committed `tools/blender/room-source.blend` holds the whole room (meshes, transforms, material colors, light rigs). `yarn bake` builds the site's glTFs and lightmaps from it, and the app reads transforms and colors from the glTFs.

**Architecture:** A one-off migration script builds the source file from today's glTFs, generators, fixes, palette and React-made geometry. Then the generators, the per-bake fixes and the migration are deleted (approach B). `run.mjs` copies the source to `out/bake.blend`, unwraps, bakes and exports. A vitest contract test pins every node and material the components use against the glTFs, so a bad export fails `yarn test` and the deploy.

**Tech Stack:** Blender 5.2 Python (headless, `tools/blender/run.mjs`), Node, React Three Fiber + drei `useGLTF`, three 0.187, vitest 5, Git LFS.

**Spec:** `docs/superpowers/specs/2026-12-23-room-source-blend-design.md`

## Global Constraints

- Never open `C:\Users\khali\Documents\Blender\Room\room.blend` for writing.
- Commit only when Bruno asks. Each task ends with a *suggested* commit; ask before making it. Push only when asked. When pushed, the push is a release (SemVer patch: same site, new pipeline), with a CHANGELOG entry and an annotated tag. No AI attribution in commits.
- Tasks 2 to 6 change the glTFs and the components together. Nothing may be pushed between Task 2 and Task 6.
- After every change that runs in the browser, clear localStorage on `localhost:5174` only, never on borta.eu.
- Browser checks: one viewport per run.
- Blender: `C:/Program Files/Blender Foundation/Blender 5.2/blender.exe`, or `BLENDER_PATH`.
- The site must look the same as before, except for the light bouncing off the chair, whose `Material` turns from green (130, 199, 82) to the site's `#4A5CC8`.
- Hit boxes (`CristoTarget`, the duck's, the drawer's handle box), the background disc in `Apartment.jsx` and the steam effect stay in code.
- Day/night lighting colors that imitate light (`INSIDE`, `HOLE`, `LED`, `DUCK_NIGHT`, the night multipliers) stay in code. Only the palette (`MATERIAL_COLORS`), glow (`MATERIAL_GLOW`) and lift (`MATERIAL_LIFT`) move into the file.

## Review Focus

1. A new item in a joined model (`Room`, `Table`) renumbers `Cube002_N`, and materials land on the wrong parts. Pinned by Task 1's pairing test and Task 3's material-order step.
2. A material arrives without a chosen color: a default grey from an import, or a new gadget nobody colored. Pinned by Task 3's export check and Task 1's palette test.
3. A bake run twice from the same source yields different structure, e.g. the Table fixes being applied again. Pinned by Task 3, Step 6.
4. The duck sheared or sliding the wrong way after the hierarchy moved into the glTF. Pinned by Task 5's hierarchy test and the browser check.
5. A fresh clone without LFS gets a pointer file instead of the `.blend`, and `yarn bake` fails obscurely. Pinned by Task 3, Step 2.

---

### Task 1: The glTF contract test

**Files:**
- Create: `src/components/models/gltfContract.test.js`

**Interfaces:**
- Produces: `primitiveNames(gltf): Map<string, string|null>`, from three-side node name to material name, exported from the test file's sibling `src/components/models/gltfNames.js`. Rule: a node whose mesh has one primitive is named `sanitize(node.name)`. A node whose mesh has several gets a group `sanitize(node.name)`, and the primitives are named `sanitize(mesh.name)` for index 0 and `sanitize(mesh.name) + "_" + i` after that. `sanitize` = `PropertyBinding.sanitizeNodeName` from three. Confirmed against `Table.gltf`: mesh `Cube.002`, parts `Cube002`, `Cube002_1`…

- [ ] **Step 1: Write the tests** in `gltfContract.test.js`. For each `src/components/models/*.jsx` that calls `useGLTF(asset("/models/X.gltf"))`:
  - `it("${file}: every nodes.Name it reads exists in X.gltf")`: collect `nodes.Name` and `nodes["Name"]` from the source and expect each to be a key of `primitiveNames(gltf)` or a node name.
  - `it("${file}: every material it reads exists in X.gltf")`: same for `materials.Name` and `materials["Name"]`. Skip the component's own local objects (`tray.*`, `crankMaterials`, `handMaterial`) by only matching identifiers named exactly `materials` or `gltfMaterials`.
  - `it("${file}: each part keeps its material")`: for each JSX element containing both `geometry={nodes.A.geometry}` and `material={materials.B}` (or `materials["B"]`), expect `primitiveNames(gltf).get("A") === "B"`.
- [ ] **Step 2: Run** `yarn vitest run src/components/models/gltfContract.test.js`. Expected: PASS on today's glTFs. This is a characterization test. If a case fails, the test has the rule wrong: fix the test, not the models.
- [ ] **Step 3: Mutation check.** Temporarily swap two materials in `Table.jsx` (`Cube002_3` ↔ `Cube002_4`) and run again. Expected: the pairing test FAILS. Revert.
- [ ] **Step 4: Suggested commit:** `test: pin the models' node and material names to their glTFs`.

### Task 2: Build `room-source.blend` (the migration)

**Files:**
- Create (temporary, deleted in Task 3): `tools/blender/migrate_to_source.py`, `tools/blender/out/palette.json`
- Create: `tools/blender/room-source.blend` (LFS)
- Modify: `.gitattributes` (new), via `git lfs track`

**Interfaces:**
- Consumes: today's `build_bake_scene.py` functions (`import_model`, `remove_microphone`, `join_curtain_rod`, `whiten_purifier_disc`, `build_lamp`, `build_tree`, `build_sconce`, `build_player`, `build_phone`, `leave_moving_parts_out`, `build_lights`, `unwrap`).
- Produces: `room-source.blend` with:
  - one collection per `common.MODELS` key, plus `Day Lights`, `Night Lights`, `Tree Lights`;
  - every object carrying `obj["model"]` and the `model::` name prefix, as today;
  - every material with Base Color = palette color, and custom properties `palette = True`, plus `glow = "#RRGGBB"` and/or `lift = float` where today's tables have them;
  - `no_bake = True` on the clock hands, the crank, and every new drawer part below.

- [ ] **Step 1: Set up LFS.** `git lfs install` (Bruno approved LFS), then `git lfs track "tools/blender/*.blend"` while `.gitignore` keeps `tools/blender/out/`. Expected: `.gitattributes` contains `tools/blender/*.blend filter=lfs diff=lfs merge=lfs -text`.
- [ ] **Step 2: Dump the palette.** A one-line node script imports `MATERIAL_COLORS`, `MATERIAL_GLOW` and `MATERIAL_LIFT` (export the latter two for this one run, or read them by regex) and writes `tools/blender/out/palette.json`: `{ colors: {name: "#hex"}, glow: {name: "#hex"}, lift: {name: number} }`. No `{light, dark}` values exist; if one appears, stop and ask.
- [ ] **Step 3: Write `migrate_to_source.py`.** It runs today's `main()` steps up to and including `build_lights()`, then `unwrap(name, size)` for every model. That applies the weld, `close_on_desk`, `flatten_doubled_legs` and `face_closed_sides_out` once. Then it:
  - Sets every material's Principled Base Color from `palette.json` (sRGB hex → linear) and the custom properties above. Material names are prefixed: look them up with `unprefixed`. A material with no palette entry: print it and exit 1.
  - Builds the drawer's parts in the `Drawer` collection, in three.js coordinates converted with `three_to_blender`, mirroring `Drawer.jsx` today. The names are the contract for Task 5:
    - `DrawerPlace`: an Empty at the drawer node's translation and rotation, scale 1. The existing `drawer` mesh becomes its child, keeping its scale `[0.778, 0.671, 0.919]`, with its local transform set so its world transform is unchanged.
    - Children of `drawer`, in the drawer's own units: `DrawerHole` (a plane 1.57 × 0.54 at `[0, 0, 0.688]`) and `DrawerLed` (a box `STRIP` = 1.5 × 0.025 × 0.05 at `[0, 0.232, 0.715]`). These are static.
    - `DrawerSlide`: an Empty, child of `DrawerPlace`, at the origin, scale 1. Its children:
      - `DrawerSlideScaled`, an Empty with the drawer's scale, holding `TrayBottom`, `TraySideL`, `TraySideR` and `TrayBack`, from the four `TRAY` rows in order;
      - `Duck`, an Empty at `[0, -0.185 * 0.671, 0.15 * 0.919]`, Y rotation `-π/2 + 0.5`, scale 0.2, holding `DuckBody`, `DuckTail`, `DuckHead`, `DuckBeak`, `DuckEyeL` (z = +0.22) and `DuckEyeR` (z = −0.22), with the positions, rotations and scales from `Duck.jsx`.
    - Low-poly UV spheres: 16 segments × 12 rings for the body and head, 12 × 8 for the tail and beak, 8 × 6 for the eyes. Materials: `Duck Body #F2C230`, `Duck Beak #F07A1A`, `Duck Eye #16161C`, `Drawer Inside #CFCBD8`, `Drawer Hole #8F8A9C`, `Drawer Led #D6D2DE`, all with `palette = True`. These colors are the day colors; the app still swaps them by theme in code.
    - All of them get `no_bake = True` and `model = "Drawer"`.
  - Splits `Room` and `Table` into items, after the fixes and the palette, so the welded, fixed geometry is what gets split:
    - Before splitting, it stores each model's material order, read from today's `public/models/<Model>.gltf` primitive order, as the collection property `material_order` (a list of names), and the glTF's mesh name (`Cube.002` for Table) as `mesh_name`.
    - It separates the mesh by loose parts, then assigns each part to an item by its materials and its bounding box. The items and collections are the tree in the spec's "Folders and joined meshes": `Room` → `Structure` (Floor, Walls, Carpet), `Curtains`, `Foams`; `Table` → `Desk` (Top, Legs), `Computer` (Screens, Keyboard, Numpad, Mouse, Mousepad), `Audio` (GoXLR), `Stream Deck`, `Camera`, `Desk Light`, `Coaster`.
    - Build the assignment rules by inspecting the parts (materials, centers, sizes) and print every rule's hits. A part no rule claims: print it, and exit 1.
    - Name each object `model::<Item>`, give it `join = "<Model>"`, and keep `model`. Items that turn out not to exist, or extra ones that do, are reported to Bruno with the renders in Step 6 rather than forced into the list.
  - Moves the other models' objects into the tree unchanged, and puts `Day Lights`, `Night Lights` and `Tree Lights` under a `Lights` collection.
  - Removes the bake image nodes, if any, and saves `tools/blender/room-source.blend`. Must not save over `out/bake.blend`.
- [ ] **Step 4: Run** `blender -b --factory-startup --python tools/blender/migrate_to_source.py`. Expected: ends with `SOURCE OK`, and the file is about 3 MB.
- [ ] **Step 5: Check the file.** A throwaway check script (not committed) opens it headless and asserts:
  - every mesh object has `model`;
  - every material has `palette`;
  - the `no_bake` list matches the one above;
  - the drawer hierarchy and names match;
  - `DrawerPlace`'s world transform equals the old `drawer` node's translation and rotation;
  - no image node is named `LIGHTMAP_BAKE`.

  Expected: all pass.
- [ ] **Step 6: Look at it.** Render Workbench stills to the scratchpad and read them:
  - The drawer area with the drawer parts visible. Expected: the duck sits in the tray and isn't sheared.
  - Each `Room` and `Table` item alone. Expected: each still shows one recognizable thing (the keyboard is the keyboard, the Stream Deck is the Stream Deck). Show Bruno the Table items before going on.
- [ ] No commit yet: Task 3 deletes the migration in the same change.

### Task 3: The bake reads the source

**Files:**
- Modify: `tools/blender/run.mjs`, `tools/blender/common.py`, `tools/blender/export_uv2.py`
- Rename and shrink: `tools/blender/build_bake_scene.py` → `tools/blender/unwrap_lightmaps.py`
- Delete: `tools/blender/migrate_to_source.py`, `tools/blender/sources/gramophone.glb`, but only if nothing still reads them; `out/palette.json` is scratch.
- Test: `tools/blender/bakeArgs.test.mjs` (existing), plus a new `tools/blender/sourceFile.test.mjs`

**Interfaces:**
- Consumes: `room-source.blend` from Task 2.
- Produces:
  - `common.SOURCE_BLEND = os.path.join(HERE, "room-source.blend")`; `GENERATED` is deleted;
  - `sourceFileError(path): string|null` in `tools/blender/sourceFile.mjs`, which returns a message when the file is missing or is an LFS pointer (starts with `version https://git-lfs`);
  - glTFs whose materials carry `extras: { palette: true, glow?: "#hex", lift?: number }`.

- [ ] **Step 1: Write** `sourceFile.test.mjs`. Expect `sourceFileError` to:
  - return null for a real file;
  - mention `git lfs pull` for a pointer file;
  - mention the path for a missing one.

  Use temp files.
- [ ] **Step 2: Run it.** Expected: FAIL, because the module is missing. Implement `sourceFile.mjs`. Run again. Expected: PASS.
- [ ] **Step 3: `run.mjs`:**
  - exit with `sourceFileError(...)` when it returns a message;
  - otherwise copy `room-source.blend` to `out/bake.blend` (`copyFileSync`);
  - then run `unwrap_lightmaps.py`, which opens `out/bake.blend`, runs `unwrap` for every model and saves it;
  - then the bake and the export, as today.
- [ ] **Step 4a: Join.** `unwrap_lightmaps.py` first joins, per model, every object with `join = "<Model>"` into one object named `<Model>::<Model>`, with the mesh name today's glTF uses (`Cube.002` for Table; read it per model from the current glTF and store it in the source as the collection property `mesh_name` during Task 2). It then reorders the material slots to the collection's `material_order`, appends any material not in it at the end, and writes the new order back to the collection property in the **source** file (so the next bake keeps it). The source file is opened only to update that property.
- [ ] **Step 4b: `unwrap_lightmaps.py`** keeps only `unwrap` and the weld. Delete:
  - every generator, `import_model` and the fixes;
  - `close_on_desk`, `flatten_doubled_legs` and `face_closed_sides_out`, together with their calls in `unwrap`.

  The source already carries their result. The weld stays: it is idempotent.
- [ ] **Step 5: `export_uv2.py`:**
  - `export_extras=True`;
  - `strip_prefixes` still pops node extras but keeps material extras;
  - before exporting, any material without `palette` → print `EXPORT FAILED <model>: material <name> has no palette color` and exit 1;
  - the structure guard no longer refuses changes: it prints `STRUCTURE CHANGED <model> {diff}` and continues, because Task 1's test now guards the names.
- [ ] **Step 6: Run** `yarn bake`. Expected:
  - `BUILD`, `BAKE OK`, `EXPORT OK`;
  - `STRUCTURE CHANGED` only for `Drawer` (the new nodes and materials). `Room` and `Table` must come out with today's node, mesh and primitive order. Any other model listed means something moved: stop and investigate.

  Then run `yarn bake` a second time. Expected: no `STRUCTURE CHANGED` lines at all, which shows the bake is repeatable.
- [ ] **Step 7: Run** `yarn vitest run src/components/models/gltfContract.test.js`. Expected: PASS, with `Drawer.jsx` unchanged so far, since its old names still exist.
- [ ] **Step 8: Suggested commit** (bundled with Task 4; ask Bruno first): `build: bake the room from one source .blend`.

### Task 4: Colors, glow and lift come from the glTF

**Files:**
- Modify: `src/lighting/lightmaps.js`, `src/lighting/useLightmappedMaterials.js`, `src/components/models/Clock.jsx`, `src/components/models/Player.jsx`
- Delete: `src/lighting/roomMaterials.js`, `src/lighting/roomMaterials.test.js`
- Test: `src/lighting/lightmaps.test.js`, `src/components/models/gltfContract.test.js`

**Interfaces:**
- Produces:
  - `lightmappedMaterials(gltfMaterials, dayMap, nightMap)`, the same signature. Each material copies `gltfMaterial.color`, reads glow from `gltfMaterial.userData.glow ?? null` and lift from `gltfMaterial.userData.lift ?? 0`;
  - `useLightmappedMaterials` no longer sets colors per theme.

- [ ] **Step 1: Tests.**
  - In `lightmaps.test.js`: `it("takes each material's color from the glTF")`. Given a `MeshStandardMaterial` with color `#4A5CC8`, expect the result's color `getHexString()` to be `"4a5cc8"`.
  - In the same file: `it("takes glow and lift from the glTF material's extras")`. Given `userData = { glow: "#FBFF4D", lift: 0.6 }`, expect the glow and lift uniforms to match, using whatever the existing tests read.
  - In `gltfContract.test.js`: `it("every material in every glTF has a chosen color")`, expecting `extras.palette === true` for all materials in `public/models/*.gltf`.
- [ ] **Step 2: Run.** Expected: the first two FAIL. The third PASSES after Task 3.
- [ ] **Step 3: Implement.** The hand and crank materials in `Clock.jsx` and `Player.jsx` take `gltfMaterials["Clock Hand"].color` and the crank's material colors. Delete `roomMaterials.js` and its test.
- [ ] **Step 4: Run** `yarn test` and `yarn lint`. Expected: all pass.

### Task 5: The drawer and the duck come from `Drawer.gltf`

**Files:**
- Modify: `src/components/models/Drawer.jsx`, `src/components/models/Duck.jsx`
- Test: `src/components/models/gltfContract.test.js`

**Interfaces:**
- Consumes: the Task 2 names (`DrawerPlace`, `drawer`, `DrawerHole`, `DrawerLed`, `DrawerSlide`, `DrawerSlideScaled`, `TrayBottom`, `TraySideL`, `TraySideR`, `TrayBack`, `Duck`, `DuckBody`, `DuckTail`, `DuckHead`, `DuckBeak`, `DuckEyeL`, `DuckEyeR`).
- Produces: `Duck({ parts, active, night, ...props })`. `parts` holds the six part meshes' `{ geometry, position, rotation, scale, material }` and the Duck Empty's transform. Its materials stay matcap, taking their color from the glTF material.

- [ ] **Step 1: Test.** `it("Drawer.gltf holds the drawer hierarchy")` parses `Drawer.gltf` and expects:
  - `DrawerPlace` has the children `drawer` and `DrawerSlide`;
  - `drawer` has `DrawerHole` and `DrawerLed`;
  - `DrawerSlide` has `DrawerSlideScaled` and `Duck`;
  - `Duck`'s scale is uniform;
  - `DrawerPlace`'s and `DrawerSlide`'s scales are absent or `[1, 1, 1]`.

  Run it. Expected: PASS after Task 3.
- [ ] **Step 2: Rewrite `Drawer.jsx`.** Its group tree mirrors the nodes:
  - `DrawerPlace` → the scaled `drawer` group with the fronts, the hole and the strip;
  - `DrawerSlide` → `DrawerSlideScaled` with the upper front, the tray and the handle box (the hit box stays code), plus the `Duck` group.

  Transforms come from `nodes.X.position/quaternion/scale`. `SCALE`, `TRAY`, `STRIP` and the duck's numbers are deleted. The slide still animates the `DrawerSlide` group's z by `OUT * scale.z`. The debug panel's defaults are `nodes.DrawerPlace.position`.
- [ ] **Step 3: Rewrite `Duck.jsx`** to render `parts`. It keeps the squeeze, quack, `findEgg` and `HIT` box as they are.
- [ ] **Step 4: Run** `yarn test`. Expected: PASS, including the contract test for the new names.
- [ ] **Step 5: Browser** (desktop viewport, one run):
  - Open the drawer by day and by night. Expected: the duck appears, squeezes and quacks, and the LED glows at night.
  - Squeeze it 10 times fast. Expected: "Under Pressure".
  - Clear localhost:5174 storage after.

### Task 6: Every model reads its transforms from its glTF

**Files:**
- Modify: `src/components/models/Room.jsx`, `Table.jsx`, `Chair.jsx`, `Clock.jsx`, `Bike.jsx`, `Trash.jsx`, `Purifier.jsx`

**Interfaces:**
- Consumes: the glTF nodes. `nodes.<NodeName>` exposes `position`, `quaternion` and `scale`.

- [ ] **Step 1: Test.** In `gltfContract.test.js`, add `it("${file}: no transform is typed as numbers")`. For these components, expect no `position={[`, `rotation={[` or `scale={` followed by a digit. Allowed exceptions, each listed in the test with its reason:
  - the clock hands' z rotation, driven by time;
  - the chair seat's `REST`, the rest angle the seat swivels from.

  Run it. Expected: FAIL for the files listed above.
- [ ] **Step 2: Replace** each typed transform with the node's `position`, `quaternion` and `scale`. Rules:
  - The clock hands keep the node's position and scale and its x/y rotation, with z from `clockHands`.
  - The chair seat starts from the node's rotation.
  - Purifier's panel defaults come from `nodes.Purifier.position`.
- [ ] **Step 3: Run** `yarn test` and `yarn lint`. Expected: PASS.
- [ ] **Step 4: Suggested commit** (Tasks 4 to 6 together, or split per task if Bruno prefers): `refactor: the models take their colors and places from the glTFs`.

### Task 7: Side by side, and the docs

**Files:**
- Modify: `tools/blender/*.py` docstrings that mention the generators; `docs/superpowers/specs/2026-12-23-room-source-blend-design.md` (only if something turned out different)

- [ ] **Step 1: Lightmap numbers.** A throwaway script compares every `public/lightmaps/**/*.webp` with the version on `main` (`git show main:<path>`), as mean absolute difference per channel. Expected: small noise everywhere; the largest differences are on `Chair-*` and on the surfaces next to it. Report the table to Bruno.
- [ ] **Step 2: Screenshots** at the same camera views (room overview, desk, drawer open), by day and by night, in the normal season and with `?season=christmas` (or however `season.js` forces it): `main` built and served next to this branch. Expected: the same image apart from the chair's bounce. Show them to Bruno side by side.
- [ ] **Step 3: Size.** Compare the `public/models` total with `main`. Expected: only `Drawer.gltf` grows, by a few KB.
- [ ] **Step 4: Run** `yarn lint`, `yarn test` and `yarn build`. Expected: all pass.
- [ ] **Step 5: Suggested commit:** `docs: the bake scripts describe the source .blend`. Release only when Bruno asks to push: a patch bump, a CHANGELOG entry ("Changed: the room is now built from one Blender file; the chair's light is a touch bluer"), and the tag.
