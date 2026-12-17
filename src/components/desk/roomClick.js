import { useCameraView } from "../../stores/cameraView";

const inRoom = () => useCameraView.getState().view === "room";

// Pointer handlers for a 3D object that is clickable only from the
// whole-room view: shows a pointer on hover and runs `action` on click.
export const roomClick = (action) => ({
  onClick: (event) => {
    if (!inRoom()) return;
    event.stopPropagation();
    document.body.style.cursor = "";
    action();
  },
  onPointerOver: (event) => {
    if (!inRoom()) return;
    event.stopPropagation();
    document.body.style.cursor = "pointer";
  },
  onPointerOut: () => {
    document.body.style.cursor = "";
  },
});
