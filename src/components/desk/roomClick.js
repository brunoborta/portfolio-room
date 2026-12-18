import { useCameraView } from "../../stores/cameraView";
import { hoverRing, useCursorTarget } from "../../cursor/cursorTarget";

const inRoom = () => useCameraView.getState().view === "room";

// Pointer handlers for a 3D object that is clickable only from the
// whole-room view: on hover the cursor rings it, with its `chapter` of the
// story, and a click runs `action`.
export const roomClick = (action, chapter = null) => {
  const ring = hoverRing(chapter);
  return {
    onClick: (event) => {
      if (!inRoom()) return;
      event.stopPropagation();
      document.body.style.cursor = "";
      useCursorTarget.getState().clear();
      action();
    },
    onPointerOver: (event) => {
      if (!inRoom()) return;
      document.body.style.cursor = "pointer";
      ring.onPointerOver(event);
    },
    onPointerOut: (event) => {
      document.body.style.cursor = "";
      ring.onPointerOut(event);
    },
  };
};
