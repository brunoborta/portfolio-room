import { toDesktop } from "./drag";

// A pointer event's position in desktop pixels.
export function desktopPoint(event) {
  const surface = event.currentTarget.closest("[data-desktop]");
  if (!surface) return { x: 0, y: 0 };
  return toDesktop(surface, event.clientX, event.clientY);
}

// How long a finger rests on a file before its menu opens, and how far it
// may wander meanwhile (in screen pixels) before it counts as a drag.
const HOLD_MS = 500;
const HOLD_SLOP = 10;

// On a touch screen, holding a finger on a file opens its menu, as a right
// click does with a mouse. The tap that ends the hold is swallowed, so the
// file isn't selected or opened too. (iOS has no contextmenu event for it.)
export function holdForMenu(event, open) {
  if (event.pointerType !== "touch") return;
  const start = { x: event.clientX, y: event.clientY };
  const at = desktopPoint(event);
  const held = event.currentTarget;

  // Only the held file's own click: a tap on the menu must go through.
  const swallowClick = (click) => {
    if (!held.contains(click.target)) return;
    click.stopPropagation();
    click.preventDefault();
  };
  const stop = () => {
    clearTimeout(timer);
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", stop, true);
    window.removeEventListener("pointercancel", stop, true);
  };
  const move = (pointer) => {
    const moved = Math.hypot(
      pointer.clientX - start.x,
      pointer.clientY - start.y
    );
    if (moved > HOLD_SLOP) stop();
  };
  const timer = setTimeout(() => {
    stop();
    open(at);
    window.addEventListener("click", swallowClick, { capture: true });
    // If no click follows the hold, stop waiting for it. iOS sends the
    // click a moment after the finger lifts.
    setTimeout(
      () =>
        window.removeEventListener("click", swallowClick, { capture: true }),
      HOLD_MS + 400
    );
  }, HOLD_MS);

  window.addEventListener("pointermove", move, true);
  window.addEventListener("pointerup", stop, true);
  window.addEventListener("pointercancel", stop, true);
}

// Handlers that make a file deletable: Delete or Backspace while it has
// focus, or "Delete" in its menu, from a right click or, on a touch screen,
// a held finger. Spread on its button.
export const deletable = (entryId, { trash, openMenu }) => ({
  // Capture: the button's own pointerdown starts dragging it.
  onPointerDownCapture: (event) =>
    holdForMenu(event, ({ x, y }) => openMenu(entryId, x, y)),
  onContextMenu: (event) => {
    event.preventDefault();
    event.stopPropagation();
    const { x, y } = desktopPoint(event);
    openMenu(entryId, x, y);
  },
  onKeyDownCapture: (event) => {
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      trash(entryId);
    }
  },
});
