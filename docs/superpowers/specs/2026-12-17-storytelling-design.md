# Storytelling — design

## Intent

The scroll used to tell a straight story: welcome to my lair, I am a
developer from Brazil now living in Germany, contact me. With click
navigation that story fell apart: the room is a place to explore, but
nothing leads a visitor through it or to the contact.

The visitor is someone who enjoys animation and came to play. So the story
must come out of exploring, not out of a text to read top to bottom.

## Goals

- The room stays free to explore: no rails.
- The old scroll panels become numbered chapters, each told by an object:
  1. My Work Vault ("welcome to my digital lair") — the chair
  2. The Developer Journey — the right monitor
  3. Two Worlds (Porto Alegre → Berlin) — the Cristo
  4. Contact — the left monitor (BortaOS → contact-me)
  The object-per-chapter mapping is my proposal, accepted in outline by
  Bruno; the numbers guide whoever wants the order.
- Playful extras, with no number: the record player, the air purifier and
  the clock (it really tells the time). The tree does nothing.
- Chapters that need more text than a monitor holds use floating panels in
  the page, like the old scroll's cards.
- A number goes only on objects that show something when clicked (Bruno).
- Revised by Bruno: the intro text (chapter 1) is a card that opens when the
  room appears and tucks into a side tab; its copy is a placeholder until he
  rewrites it (the "Bruno Borta / Welcome" page text will change too). The
  chair stays a playful spin with an empty ring.
- The entrance (Bruno) replaces the typed intro and its button: over the
  blurred room "Bruno Borta" rises in at the top right and fades, then
  "Welcome to my room!" at the left a little lower; the blur clears as the
  room zooms in, and the My Work Vault card slides in from the left. Closing
  it slides it back out to the left, where it leaves the "1" tab. The room's
  fixed titles, the boko33 credit and the computer hint are gone (Bruno
  puts the hint in chapter 1's text). The tab also takes the camera back to
  the room.
- The developer journey (2) is the ring on the left monitor: it goes to the
  desk view, where the right monitor shows the text. The right monitor has
  no ring and isn't clickable from the room; from the desk view it still
  zooms in. Its Two Worlds button is gone: Two Worlds is the Cristo's.
- Two Worlds (Bruno): no button back to the journey either. From the Cristo,
  clicking the right monitor zooms in on Two Worlds; zooming out returns to
  the Cristo, and from the Cristo to the room.
- The Two Worlds view showed the GoXLR and stream deck without sides; the
  bake build now closes the open sides of the gadgets resting on the desk
  (a few hundred triangles), rather than moving the camera.

## Desktop: the cursor

A custom cursor, a small ball that follows the mouse with a little lag.
Over something clickable in the room it grows into a ring around the whole
object, with the chapter's number inside for the story objects and empty
for the extras. It exists only over the 3D room; over page UI (navigation,
switch, the monitors' own screens) the normal cursor comes back. It is off
on touch screens and for visitors who prefer reduced motion it does not lag.

## Mobile

No hover, so no cursor. A bar with 1–2–3–4 at the bottom replaces the
navigation dots and doubles as the mobile menu: a number takes the camera
to its object; tapping the object works too.

## Approaches considered

- Guided tour (stops with "next"): clear, but a rail like the old scroll.
- Free room with discoveries and a "3 of 7" counter: playful, but easy to
  leave without the basics.
- Free room with numbered chapters (chosen, Bruno's idea): free to play,
  and the numbers carry the order without forcing it.

## Order of work

1. The cursor, with the numbers (this step).
2. Clicking a chapter opens it: camera move plus its floating panel.
3. The mobile bar.
4. The clock as an extra, and a shorter intro.

## Left to decide later

- Each chapter's final text and whether the chair is the right object for
  chapter 1.
- What clicking the clock does.
