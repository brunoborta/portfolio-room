# Christmas tree — design

## Intent

At night, the room's back-right corner, where the bike stands, is the
emptiest part of the scene. During the holidays a Christmas tree full of
lights replaces the bike, so the room gets more light and a seasonal touch.
For the rest of the year the bike stays, because it is Bruno's real bike
("Welcome to my (actual) room").

## Goals

- From 1 December to 15 January (the visitor's local date), the scene shows
  the tree instead of the bike. Bruno set the end date ("até meio de
  janeiro"); the 1 December start is my call.
- The tree lights the room at night through the bake, like the floor lamp.
- A visitor downloads only one set: the tree and the Christmas lightmaps,
  or the bike and the normal lightmaps. Never both.

## Non-goals and anti-goals

- No per-light flicker on the theme switch. All night lights come on
  together (commit c995534). Splitting the night bake into layers is parked.
- No colored "pisca-pisca" lights. Red and green would fight the purple and
  yellow palette.
- The tree must not look like an afterthought next to the low-poly models:
  the same faceted, flat-shaded style as the lamp.

## Approaches

1. **Two full lightmap sets, one loaded** (chosen). `yarn bake` bakes the
   room twice from the same `bake.blend`: once with the bike, once with the
   tree. The app picks the set by date. The tree's light reaches the walls,
   the floor and the desk, so every model needs Christmas lightmaps, not only
   the tree. It costs about 1.3 MB more in the repo and nothing more for
   visitors.
2. **One bake with the tree's glow added at runtime** (a real-time point
   light or an additive glow decal). Rejected: the rest of the room is unlit
   `MeshBasicMaterial`, so a real-time light would not show on it, and a
   decal would look pasted on.
3. **Tree all year.** Rejected by Bruno: a tree in July looks forgotten.

## The tree (Bruno chose option 1: warm white lights)

- Built by script in `tools/blender/build_bake_scene.py`, like the lamp. It
  has stacked faceted cones of branches, a short trunk, a star on top,
  ornament balls and a strand of small bulbs.
- It stands on the floor where the bike stands, against the foam wall. It is
  tall enough to fill the corner and stays below the foam panels.
- Ornaments use the site's palette (`src/themes.js` and the room): yellow
  `#F2D16B`, navy `#2D3671` and lilac `#A99CC8`. The branches are a deep green that sits in the palette,
  and the star is yellow.
- **Bulbs:** warm white `#FFD9A0`. They are off by day and on at night, and
  they glow through the existing `uGlow * uNight` path.
- **Night bake:** the bulbs are emitters and a soft point light sits inside
  the tree, so the corner, the floor and the nearby wall get warm light.
- **Twinkle:** each bulb gently pulses in its own rhythm in the app. This
  changes the bulbs' glow only; the baked light on the room stays still.

## Season switch

- `isChristmas(date)` is true from 1 Dec 00:00 to 15 Jan 23:59:59, local
  time, every year.
- A `?season=christmas|normal` query parameter overrides the date, so the
  other set can be previewed at any time of year.
- The choice is made once at load. A page left open across midnight on
  15 January keeps its set until reload.

## Left to the builder

The exact tree proportions, the number of bulbs and ornaments, the light
strengths (tuned with Bruno, as with the lamp) and the twinkle speed.
