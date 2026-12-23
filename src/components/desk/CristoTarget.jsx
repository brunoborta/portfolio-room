import { useCameraView } from "../../stores/cameraView";
import { anchors } from "../../three/sceneAnchors";
import { roomClick } from "./roomClick";
import { usesMouse } from "../../utils/pointer";
import { BOX_COLOR, useHitBoxes } from "../../stores/hitBoxes";

// On touch screens chapter 2 is the Cristo alone, with its card; with a
// mouse it is framed with the monitor that tells Two Worlds.
const chapterTwo = () => (usesMouse() ? "twoWorlds" : "cristo");

// The Cristo statue is merged into the table's white mesh (Cube002_1), so
// it has no object of its own. This invisible box, in the Table group's
// space, stands in for it: it is the Two Worlds framing anchor and the
// statue's click target. Measured from the statue's connected vertices.
const CENTER = [2.4745, 0.9985, -0.232];
const SIZE = [1.075, 1.789, 0.666];

export default function CristoTarget() {
  const show = useHitBoxes((s) => s.show);
  return (
    <mesh
      ref={(mesh) => (anchors.cristo = mesh)}
      position={CENTER}
      visible={show}
      // Chapter 2 of the story: Two Worlds.
      {...roomClick(() => useCameraView.getState().setView(chapterTwo()), 2)}
    >
      <boxGeometry args={SIZE} />
      <meshBasicMaterial color={BOX_COLOR} wireframe />
    </mesh>
  );
}
