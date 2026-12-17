import { toDesktop } from "./drag";

// A pointer event's position in desktop pixels.
export function desktopPoint(event) {
  const surface = event.currentTarget.closest("[data-desktop]");
  if (!surface) return { x: 0, y: 0 };
  return toDesktop(surface, event.clientX, event.clientY);
}

// Handlers that make a file deletable: Delete or Backspace while it has
// focus, or "Delete" in its right-click menu. Spread on its button.
export const deletable = (entryId, { trash, openMenu }) => ({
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
