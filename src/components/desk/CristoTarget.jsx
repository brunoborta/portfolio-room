import { useCameraView } from "../../stores/cameraView";
import { anchors } from "../../three/sceneAnchors";
import { roomClick } from "./roomClick";
import { usesMouse } from "../../utils/pointer";

// On touch screens chapter 3 is the Cristo alone, with its card; with a
// mouse it is framed with the monitor that tells Two Worlds.
const chapterThree = () => (usesMouse() ? "twoWorlds" : "cristo");

// The Cristo statue is merged into the table's white mesh (Cube002_1), so
// it has no object of its own. This invisible box, in the Table group's
// space, stands in for it: it is the Two Worlds framing anchor and the
// statue's click target. Measured from the statue's connected vertices.
const CENTER = [2.4745, 0.9985, -0.232];
const SIZE = [1.075, 1.789, 0.666];

export default function CristoTarget() {
  return (
    <mesh
      ref={(mesh) => (anchors.cristo = mesh)}
      position={CENTER}
      visible={false}
      // Chapter 3 of the story: Two Worlds.
      {...roomClick(() => useCameraView.getState().setView(chapterThree()), 3)}
    >
      <boxGeometry args={SIZE} />
    </mesh>
  );
}
