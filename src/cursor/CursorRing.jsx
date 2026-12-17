import { useFrame } from "@react-three/fiber";
import { ringAround } from "./ring";
import { ringState, useCursorTarget } from "./cursorTarget";

// Inside the canvas: each frame, works out where on the page the ring goes
// around the object under the pointer.
export default function CursorRing() {
  useFrame(({ camera, size }) => {
    const { target } = useCursorTarget.getState();
    if (!target) {
      ringState.valid = false;
      return;
    }
    Object.assign(ringState, ringAround(target.object, camera, size), {
      valid: true,
    });
  });
  return null;
}
