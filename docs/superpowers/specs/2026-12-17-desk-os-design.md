# Desk OS: the two monitors become the interactive heart of the room

Status: approved · 2026-12-17

## Intent

The room should have things to play with, not just things to scroll past.
The desk's two monitors become the place where a visitor reads about Bruno and
gets in touch:

- **Left monitor:** a small retro OS in the style of Windows 3.11, with a
  desktop, folders and windows that open, drag and close.
- **Right monitor:** the "about me" text.
- **Matrix video:** stops being the default screen content and becomes a
  screensaver.

Contact becomes a joke with a payoff. `contact-me.exe` sits in the middle of
the desktop, and the wallpaper is a swarm of arrows all pointing at it, like
someone desperate for a message. Opening it shows the contact form inside the
OS, with retro styling. The page-level contact section is removed.

Scrolling goes away: the site will not ship to production while the scroll
timeline still drives navigation. The visitor stays in the little room and
moves by clicking things. This design builds the click navigation (named
camera places) and does not depend on the timeline at all. The removal of
the scroll timeline itself is its own task.

## Goals

- A camera place that frames both monitors (the **desk** place), reached by
  clicking the monitors.
- From the desk view:
  - a click on the right monitor goes full screen on the text;
  - a click on the left monitor zooms in and makes the OS usable;
  - a click outside the monitor returns to the desk view.
- Before the zoom, the OS is not interactive. A click on a monitor from any
  view takes the camera there.
- Inside the OS:
  - a Photos folder (placeholder images, swapped later);
  - a few `.txt` files about Bruno;
  - Snake;
  - an iframe of `https://dragoncraft.pages.dev` (checked: 200, no
    `X-Frame-Options`, no CSP);
  - `contact-me.exe`, which opens the existing contact form, restyled retro.
- Wallpaper of arrows aimed at `contact-me.exe`, the desperate joke.
- Matrix as screensaver. It covers both monitors again 30 s after the camera
  leaves the desk and goes back to the whole-room view.
- Window state in zustand.

## Non-goals (for now)

- Easter eggs. Bruno adds them later. The design leaves room (see *File
  system as data*) but builds none.
- Removing the scroll timeline (next task, required before production). This
  work only removes its Contact step and pauses it whenever the rig owns the
  camera.
- Mobile-specific tuning of the OS.
- Real photos and final `.txt` copy.

## Anti-goals

- Using the name, logo or icons of Microsoft or Windows. The look is
  3.11-like (grey bevels, navy title bars, pixel font and icons), but the
  name and art are original. Working name: **BortaOS 3.11**.
- Tweening the camera from more than one owner. The scroll timeline and the
  click views must never fight.
- Leaving the modern contact form anywhere on the page.

## Constraints

- No library updates and no new npm dependencies. Fonts come from Google
  Fonts like the existing ones.
- Stack: R3F 8, drei 9.90, GSAP 3.13, zustand 5 rc, styled-components 6.
- The left monitor is `Screen 1` (`nodes.Cube002_16`) and the right one is
  `Screen 2` (`Cube002_17`), inside the `Table` group (rotation Y = π/4,
  scale 0.671). Both are flat quads. Center, size and facing are derived at
  runtime from their vertices, never hard-coded.

### Spike findings (2026-12-17, throwaway, removed)

- **Clicks** reach an `<Html transform>` on the monitor even with the
  `ScrollControls` html layer active, because drei puts it above that layer.
- **Scale:** in transform mode drei maps 1 CSS px to `(distanceFactor ?? 10) / 400`
  world units. The `scale` prop must compensate. Otherwise the DOM renders at
  about 1 px wide.
- **Dragging:**
  - `clientX`/`clientY` are screen pixels, not pixels of the monitor's DOM. A
    window moved about 20 times less than the cursor. Deltas must be divided
    by the projected scale (rendered rect width ÷ `offsetWidth` of the OS
    root).
  - The `pointerup` at the end of a drag also fires a `click`, which has to
    be suppressed.

## Approaches considered (camera)

| | Approach | Trade-off |
|---|---|---|
| **A, chosen** | Named views in zustand, with one `CameraRig` that owns the camera | Touches `Camera` and `Apartment` now. Survives the removal of scroll unchanged. |
| B | Extend the scroll timeline and tween over it for the zooms | Less code today. Navigation stays tied to the timeline and gets rewritten later. |
| C | drei `CameraControls` | No new dependency. Fights the GSAP timeline, so the whole timeline would migrate now. |

Bruno picked A.

## Design

### Camera: named places

- **Store** `useCameraView` (zustand):
  - `view: "room" | "desk" | "os" | "text" | "twoWorlds"`;
  - `setView(view)`;
  - `back()`: goes up one level. `os`, `text` and `twoWorlds` go back to
    `desk`; `desk` goes back to `room`.
- **`room`** is today's behavior: while the scroll timeline still exists, it
  drives the camera in this view. Every other view is a place the
  `CameraRig` owns. Nothing new is added to the timeline, and its Contact
  step is removed.
- **One target point for the whole camera.** Today the camera calls
  `lookAt` once (`Camera.jsx`). The rig keeps a `target` vector and calls
  `lookAt(target)` every frame.
- **Poses**, computed from geometry and not hard-coded:
  - `os` and `text`: target = that screen's center in world space;
    position = center + normal × d, so the screen fills about 90% of the
    viewport height;
  - `desk`: target = midpoint of the two screens, pulled back along the
    average normal so both monitors are framed;
  - `twoWorlds`: frames the right monitor together with the Cristo statue
    (`Player.gltf`, group `Vert003`, which looks like the statue; confirm it
    visually).
- **`CameraRig`:**
  - entering a rig place pauses the scroll seek and tweens position and
    target to the pose (about 1.2 s, `power2.inOut`);
  - going back to `room` tweens to the timeline's pose for the current
    offset, then hands control back to the seek.
- **While the view is not `room`:**
  - `ScrollControls` is disabled (`enabled={false}`);
  - mouse-rotation parallax on `Apartment` is paused;
  - the `Interface` cards and `Navigation` fade out and get
    `pointer-events: none`.
- **Ways in:**
  - from `room`, a click on either monitor goes to `desk`;
  - from `desk`, a click on the left monitor goes to `os`, and a click on
    the right monitor goes to `text`;
  - from `text`, a "Two Worlds" link in the document goes to `twoWorlds`;
  - a click on the Cristo also goes to `twoWorlds`. The Cristo shares the
    `Player` group, whose click plays the music, so the Cristo click has to
    stop propagation.
- **Ways out:**
  - a click outside the monitor, on a full-viewport transparent backdrop
    rendered only when the view is not `room`;
  - `Esc`;
  - both call `back()`.

### Monitors

- A `Screens` component inside the `Table` group renders one `<Html transform>`
  per screen, sized from its quad. It replaces `videoMaterial` on both
  screen meshes.
- **Occlusion:** each `<Html>` uses `occlude="blending"`, so props in front
  of the desk (lamp, chair) hide the screen content at the overview angles.
- **Layering:** the `<Html>` elements use an explicit `zIndexRange` above
  the exit backdrop, and the backdrop sits above the `ScrollControls` html
  layer. Order from top to bottom: intro and loading overlays, then monitor
  `<Html>`, then exit backdrop, then the `Interface` cards, then the canvas.
- **Theme:** the screen contents use their own fixed retro palette and do
  not follow light or dark mode. They are the computer's pixels, not the
  site's UI.
- **Inactive monitor** (view is not its own): a transparent "glass" div
  covers the content and catches the click that sets the view. The content
  underneath has `pointer-events: none`.
- **Right monitor:** a retro document viewer. In `text` it shows the
  Developer Journey text and a link to Two Worlds. In `twoWorlds` it shows
  the Two Worlds text. The floating cards stay in the scroll until the
  scroll is removed.
- **Screensaver** (store field `screensaver: boolean`):
  - starts `true`;
  - becomes `false` when the view becomes `desk` or deeper;
  - when the view goes back to `room`, a 30 s timer starts; when it expires,
    the screensaver comes back on. Entering `desk` again cancels the timer;
  - while it is on, both screens show the matrix video texture and the
    `<Html>` contents are hidden;
  - clicking a monitor while it is on wakes it and goes to `desk`.

### The OS (left monitor)

- **Virtual resolution:** fixed, about 1024 × 522, matching the screen's
  ≈1.96:1 quad, scaled into the quad. Pixel look:
  `image-rendering: pixelated` on icons and a free pixel font from Google
  Fonts (the builder picks one, for example *Pixelify Sans*).
- **File system as data:** `os/fileSystem.js`. Each entry has `id`, `name`,
  `icon`, `type` (`folder | txt | image | app`), `children` or `content` or
  `app`, `desktopPosition`, and an optional `hidden`. Easter eggs later become
  new entries, plus a `showHidden` flag in the store (no UI yet).
- **Store** `useOsStore` (zustand):
  - `windows: [{ id, entryId, title, x, y, w, h, z }]`;
  - `open(entryId)`: focuses the window if that entry is already open;
  - `close(id)`, `focus(id)`, `move(id, x, y)`;
  - `selectedIcon`;
  - `showHidden: false`.
- **Desktop:**
  - icons arranged in a grid, with `contact-me.exe` in the center;
  - one click selects an icon and a double click opens it, as in 3.11;
  - windows have a title bar for dragging (with the scale correction), a
    close box, and are bounded to the desktop.
- **Wallpaper:**
  - a generated SVG of many pixel arrows in rings, plus a few loose ones,
    each rotated to point at `contact-me.exe`'s center;
  - a slow pulse or nudge toward the center is a nice extra, not required.
- **Apps:**
  - **Photos:** a folder window of thumbnails, and an image viewer window.
    Placeholders are local SVGs in `public/media/photos/`, no external hosts.
  - **`.txt`:** a Notepad-like viewer. Copy is placeholder (partly reused
    from the WorkVault card, the rest marked TODO for Bruno).
  - **Snake:** a canvas grid; arrow keys only while its window is focused;
    `preventDefault` so the page never scrolls; restart key; score in the
    title bar.
  - **DragonCraft:** an iframe window. The iframe mounts only while the
    window is open.
  - **`contact-me.exe`:** a window with the existing `Form`, plus GitHub and
    LinkedIn links (no Instagram).
- **Form:** keeps react-hook-form and becomes retro only: sunken white
  inputs and a 3.11-style push button. It no longer uses the page `Button`,
  which stays for the intro.
- **Email:** stays on **EmailJS**, which runs in the browser with no server.
  Resend was considered, but it needs a server function and the project has
  none.
  - The form calls `sendContactMessage(data)` in `src/services/contact.js`,
    which wraps `emailjs.send` with `VITE_EMAILJS_SERVICE_ID`,
    `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY`.
  - Today the send is commented out and success is faked. This work turns
    it back on and adds a visible error state.
  - Abuse protection lives in the EmailJS dashboard: allowed origins limited
    to the production domain, plus its rate limit.

### Page changes

- The `Contact` section is replaced by an empty `SectionBlank` of the same
  height, and the timeline's Contact step is removed.
- `Navigation` stays for now. Its "Contact" dot becomes "Desk" and sets the
  view to `desk`. The other dots set `room` first, then scroll.

## Open: Bruno's

- None.

## Decided by Bruno

- Email stays on EmailJS (no server in this project).
- Social links move into the `contact-me.exe` window: GitHub and LinkedIn
  only.
- The scroll timeline is removed before production. Navigation is the rig's
  named places.
- Exit by clicking outside or `Esc`. Screensaver behavior, the BortaOS name,
  the retro-only form, single click to select and double click to open, and
  the fixed palette on the screens.

## Left to the builder

- Exact pose distances and tween timings, the pixel font, icon art, the
  arrow layout, the placeholder copy and images, Snake's tuning, and the
  window z-ordering details.
