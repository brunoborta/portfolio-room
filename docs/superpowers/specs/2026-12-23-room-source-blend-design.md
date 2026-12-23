# One .blend as the room's source

## Intent

The room has no single source today. Its pieces live in four places:

- the glTFs in `public/models`, which are imports of Bruno's 2024 `room.blend`, since fixed by the bake;
- the bake script `tools/blender/build_bake_scene.py`, which builds the lamp, the tree, the sconce, the record player, the phone and the light rigs, and fixes the imported models on every bake;
- React components, which build the duck, the drawer's tray and its LED strip;
- Bruno's `room.blend`, which stopped matching the site in 2024.

Bruno wants one `.blend` that is the room. When the real room changes, the change is made in that file and the site follows. The first changes are new low-poly gadgets: a RØDECaster II and a better-finished Stream Deck.

## Goals

- One committed `.blend` holds every modelled object on the site, its material colors, and the bake's light rigs.
- After the migration, the site looks the same as before, except for the light bouncing off the chair (see Colors).
- `yarn bake` reads that file: it unwraps the lightmap UVs, bakes the lightmaps and exports the glTFs, as today.
- Code that builds geometry for the room is retired: the generators in `build_bake_scene.py` and the geometry in `Duck.jsx` and `Drawer.jsx`.
- Behaviour stays in code: the duck's quack and squeeze, the drawer sliding, the crank turning, the clock's hands, the tree's twinkle.

## Non-goals

- The RØDECaster II and the Stream Deck. They are the next project, built in the new file.
- Changing how the site lights models at runtime. It changes only where it reads things from: the duck and the tray from a glTF, and every model's transform and material colors from its glTF.
- Editing Bruno's `room.blend`. It is still never opened for writing.

## Anti-goals

- A site that is heavier or slower than today. Only the duck and the tray become a download, a few KB.
- A file that drifts from the site. The site's glTFs must only ever come from the file.
- Losing the mesh fixes the bake applies today: the welds, the doubled surfaces, the closed sides of the desk gadgets, the joined curtain rod and the removed microphone.

## Constraints

- Blender 5.2, run headless by `tools/blender/run.mjs`, as today.
- Bruno asks for changes and Claude makes them with scripts. Nobody edits the file by hand day to day.
- The app finds objects by name: the screens, the drawer front, the crank, the clock's hands, the tree's bulbs and others. These names must survive.
- Both seasonal lightmap sets (normal and christmas) are baked from one file in one run, sharing one UV layout (see the Christmas tree design).
- The duck and the tray sit in the drawer, which slides. Like the crank and the clock's hands, they must not be baked. The app keeps shading them as today (matcap, darker at night).
- The background disc in `Apartment.jsx`, the invisible hit boxes (`CristoTarget`, the duck's and the drawer's) and the steam effect are not room objects. They stay in code.

## Approaches

Bruno chose **B**.

| | How | Trade-off |
|---|---|---|
| A | The `.blend` is the source. Each change is a small script, kept in the repo next to it. | Every change can be read and replayed. The scripts pile up. |
| **B** | The `.blend` is the source. A change's script runs once and is thrown away. | Nothing piles up. The file's history is "the binary changed", explained by the commit message. Bruno: what matters is that the file is up to date, not the order things were added. |
| C | Scripts are the source, and the `.blend` is generated. | Rejected. It is today's spread, and the hand-made models (room, desk) can't become scripts. |

Bruno also chose to start from the site's current state, not from his `room.blend`. The 2024 file still has the GoXLR, the microphone on the desk and backup collections. Starting there would mean redoing every fix since 2024.

## Design

### The file

- `tools/blender/room-source.blend`, committed. *My call:* stored in Git LFS, because each change commits the whole binary (about 3 MB today). The deploy doesn't need the file, so its checkout doesn't fetch LFS objects.
- One collection per model, named as the glTF it exports to (`Room`, `Table`, `Drawer`, `Lamp`…), with item folders inside (see Folders and joined meshes), plus `Day Lights`, `Night Lights` and `Tree Lights` under `Lights`. The duck, the tray, the LED strip and the hole behind the front join the `Drawer` collection. *My call, revised during planning:* the duck slides with the drawer, so a separate `Duck.gltf` would make the app rebuild that link by hand. It can't be a child of the drawer mesh either: the drawer is scaled differently on each axis, which would shear the duck. The `Drawer` glTF mirrors today's React hierarchy instead (see the plan).
- Object names are the names the app uses. The `model::` prefix the bake adds today stays: the export strips it.
- Objects the bake must skip keep the `no_bake` property they get today. That covers the clock's hands, the crank, the duck, the tray and the strip.

### The migration (once)

A one-off script builds `room-source.blend` with today's `build_bake_scene.py` logic:

1. import the glTFs;
2. apply the fixes once: the microphone removal, the joined rod, the purifier disc, the closed desk sides and the flattened legs;
3. build the generated models and the light rigs;
4. model the duck, the tray and the strip from the numbers in `Duck.jsx` and `Drawer.jsx`.

It saves the file and is then deleted, together with the generators. This is approach B.

### The bake (every time)

`yarn bake`:

1. copies `room-source.blend` to `out/bake.blend`, so the source never holds bake images;
2. joins each split model back into one mesh, then unwraps the lightmap UVs (`unwrap`, as today);
3. bakes both sets, as `bake_lightmaps.py` does today;
4. exports, as `export_uv2.py` does today.

`build_bake_scene.py` shrinks to step 2.

### The names guard

Today the export refuses any change in a model's node and material names. With new gadgets, that change is the point. *My call:* the guard splits in two.

- **Required names:** a list in `common.py` of every name the app looks up. The export fails if one is missing.
- **Other changes:** printed, not refused.

*My call:* the guard also pins the material of every part the app reaches. The components (gltfjsx listings) reach parts by generated names such as `Cube002_5`, which a new material in the same mesh renumbers. With only the names checked, every name would still exist and the colors would land on the wrong parts.

### Folders and joined meshes

Bruno asked for the file to be organized in folders. Today `Room` and `Table` are each one mesh: the desk's mesh holds the top, the legs, the keyboards, the camera, the GoXLR, the screens, the light, the coaster and the mousepad, with 20 materials. The Stream Deck that the next project replaces is part of it.

- In the source, `Room` and `Table` are split into one named object per item, in nested collections (Bruno approved this shape and English names):

  ```
  Room
    Structure   (Floor, Walls, Carpet)
    Curtains
    Foams
  Table
    Desk        (Top, Legs)
    Computer    (Screens, Keyboard, Numpad, Mouse, Mousepad)
    Audio       (GoXLR, later the RØDECaster)
    Stream Deck
    Camera
    Desk Light
    Coaster
  Lights        (Day, Night, Tree)
  ```

  The exact items follow what the split finds. Each item is checked by rendering it alone.
- The other models are already separate objects. They move into the same tree without being split.
- At bake time, each model whose objects carry a `join` property is joined back into one mesh, in the bake's copy only. The glTF keeps today's structure (node `Table`, mesh `Cube.002`, the same primitive order), so the site sees no change.
- The join keeps each model's material order, stored in the source. A new material goes to the end of that order. The existing parts keep their numbers (`Cube002_N`), and a new gadget only adds a part. This replaces the earlier rule that a new gadget must always be its own object.

### Positions

Positions are written twice today. `Room`, `Table`, `Chair`, `Clock`, `Bike`, `Trash`, `Drawer` and `Purifier` copy each node's position, turn and scale from their glTF into the JSX as numbers. `Drawer` and `Purifier` also use them as the debug panel's defaults. `Sconce`, `Phone`, `Tree` and `Player` already read them from the glTF nodes. If an object moved in the file, the bake would light it at the new spot and the site would draw it at the old one.

*My call:* the file holds the transform. Every model component reads it from its glTF nodes. The panels stay (Bruno's standing decision), with their defaults from the glTF node. A spot found in a panel goes into the file. The duck and the tray sit at their real spot in the drawer, so the file shows the room as it is.

### Colors

Bruno chose to move the colors into the file. They lived in `src/lighting/roomMaterials.js` so the palette could change without a bake while he was choosing it. He no longer changes them, and no color differs by theme today: the `{ light, dark }` form is unused.

- Each material's color is its Base Color in the file. The export carries it into the glTF, and the app reads it from there. `roomMaterials.js` is retired.
- The night glow (`Light`, `Lamp Shade`, `Tree Bulbs`, `Sconce Bulb`) and the daylight lift (`White.001`, `Air Purifier.001`) become custom properties on the material, exported as glTF extras.
- The migration writes today's palette, glow and lift into the file's materials.
- The bake fails if a material has no color set. *My call:* "no color set" means the material lacks a `palette` custom property that the migration and every later change set. That marks the color as chosen, and catches a default grey that came in with an import.
- Cycles' indirect light takes the colour of the surfaces it bounces off, so the Blender colors already matter to the bake. Measured on 2026-12-23: 63 of the 66 materials in the glTFs already match the palette. Two blacks differ by a step or two. The chair's `Material` is green (130, 199, 82) in the file and blue (`#4A5CC8`) on the site. After the migration it is blue in both, so the light bouncing off the chair loses its green tint. This is the one expected difference, and it is checked side by side.

### The app

- `Drawer.jsx` takes the tray, the strip, the hole and the duck's parts from `Drawer.gltf`, and keeps their materials and the sliding.
- `Duck.jsx` takes its parts from the drawer's nodes, and keeps its materials, its click handling and its hit box.
- Every model component reads its transforms from its glTF nodes. The placement panels' defaults come from there too.
- `useLightmappedMaterials`, `lightmaps.js`, `Clock.jsx` and `Player.jsx` read color, glow and lift from the glTF material instead of `roomMaterials.js`.

### How it's checked

- After the migration, `yarn bake` from the new file must give:
  - the same required names;
  - the same node and material structure as today's glTFs;
  - the same colors on every material as `roomMaterials.js` gives today;
  - lightmaps that look the same but for the chair's bounce: compared side by side in the browser, by day and by night, in both seasons.
- The tests that cover the duck, the drawer and the models keep passing.

## Left to the builder

- How the migration script is ordered, and how much of `build_bake_scene.py` it reuses.
- The vertex counts of the duck and the tray, as long as they look like today's.
- How the required-names list is gathered: by hand, or by reading the components.
- How the LFS setup is written down for a fresh clone.

