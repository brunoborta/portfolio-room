import { useOsStore } from "./osStore";

const DRAG_THRESHOLD = 3;

// The desktop is drawn through a 3D transform: pointer positions arrive in
// screen pixels and are divided by its on-screen scale.
const scaleOf = (desktop) =>
  desktop.getBoundingClientRect().width / desktop.offsetWidth || 1;

// A pointer position in desktop pixels.
export function toDesktop(desktop, clientX, clientY) {
  const rect = desktop.getBoundingClientRect();
  const scale = scaleOf(desktop);
  return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
}

// What dropping a file on an icon does: folders take it in, the trash
// deletes it, other files ignore it (it lands on the desktop under them).
export const dropTargetOf = (entry) => {
  if (entry.id === "trash") return "trash";
  if (entry.type === "folder") return `folder:${entry.id}`;
  return undefined;
};

// Whether a dragged file is over `target` and it would take the file: it is
// lit then, as a selection.
export const isDropOver = (dragging, target) =>
  target !== undefined && dragging?.over === target;

// What is under the pointer to drop on: the nearest [data-drop] around the
// topmost element there ("desktop", "trash" or "window"), or null outside
// the monitor.
export function dropTargetAt(clientX, clientY) {
  const element = document.elementFromPoint?.(clientX, clientY);
  return element?.closest("[data-drop]")?.dataset.drop ?? null;
}

// Follows the pointer from a press until its release: `onMove(dx, dy, move)`
// in desktop pixels once it has moved past a few pixels, then
// `onEnd(release)` if it did. The click that ends a drag is swallowed, so
// what was dragged isn't clicked too.
export function startDrag(event, { desktop, onMove, onEnd }) {
  const scale = scaleOf(desktop);
  const start = { x: event.clientX, y: event.clientY };
  let dragging = false;

  const move = (pointer) => {
    const dx = (pointer.clientX - start.x) / scale;
    const dy = (pointer.clientY - start.y) / scale;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    // Iframes would swallow the pointer while it passes over them.
    desktop.dataset.dragging = "true";
    dragging = true;
    onMove(dx, dy, pointer);
  };

  const swallowClick = (click) => {
    click.stopPropagation();
    click.preventDefault();
  };

  const up = (release) => {
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", up, true);
    window.removeEventListener("pointercancel", up, true);
    delete desktop.dataset.dragging;
    if (!dragging) return;
    onEnd?.(release);
    // If no click follows the drag, stop waiting for it.
    window.addEventListener("click", swallowClick, {
      capture: true,
      once: true,
    });
    setTimeout(
      () =>
        window.removeEventListener("click", swallowClick, { capture: true }),
      0
    );
  };

  // Capture phase: the screen stops pointer events from bubbling out of it,
  // and a drag must end even when the button is released elsewhere.
  window.addEventListener("pointermove", move, true);
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointercancel", up, true);
}

// Makes a file's button draggable: a ghost of it follows the pointer, and
// where it is released decides what happens (see the store's dropOn).
export const draggable = (entryId) => ({
  onPointerDown: (event) => {
    if (event.button !== 0) return;
    const desktop = event.currentTarget.closest("[data-desktop]");
    if (!desktop) return;
    const { setDragging, dropOn } = useOsStore.getState();
    startDrag(event, {
      desktop,
      onMove: (dx, dy, pointer) => {
        // What it would land on, if that would take it: lit as a selection.
        const target = dropTargetAt(pointer.clientX, pointer.clientY);
        setDragging({
          entryId,
          ...toDesktop(desktop, pointer.clientX, pointer.clientY),
          over: useOsStore.getState().accepts(entryId, target) ? target : null,
        });
      },
      onEnd: (release) => {
        setDragging(null);
        const target = dropTargetAt(release.clientX, release.clientY);
        dropOn(
          entryId,
          target,
          toDesktop(desktop, release.clientX, release.clientY)
        );
      },
    });
  },
});
