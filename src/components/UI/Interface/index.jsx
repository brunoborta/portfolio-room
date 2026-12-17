import { useCameraView } from "../../../stores/cameraView";
import { Overlay } from "./styles";
import Hero from "./sections/Hero";

// The room's titles, laid over the canvas. Clicks pass through to the 3D
// scene; the titles fade out while the camera is at a desk place.
const Interface = () => {
  const inRoom = useCameraView((s) => s.view === "room");
  return (
    <Overlay $hidden={!inRoom}>
      <Hero />
    </Overlay>
  );
};

export default Interface;
