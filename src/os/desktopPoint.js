import { DESKTOP } from "./fileSystem";

// A pointer event's position in desktop pixels. The desktop is drawn
// scaled (and in 3D) on the monitor, so client pixels don't match.
export function desktopPoint(event) {
  const surface = event.currentTarget.closest("[data-desktop]");
  const rect = surface?.getBoundingClientRect();
  if (!rect?.width) return { x: 0, y: 0 };
  const scale = DESKTOP.width / rect.width;
  return {
    x: (event.clientX - rect.left) * scale,
    y: (event.clientY - rect.top) * scale,
  };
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
