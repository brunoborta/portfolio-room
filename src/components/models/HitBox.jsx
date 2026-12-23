import { hoverRing } from "../../cursor/cursorTarget";
import { BOX_COLOR, useHitBoxes } from "../../stores/hitBoxes";

// An invisible box (from boxAround) that takes the hover and the click.
// #debug's panel can show it as a wireframe.
export function HitBox({ box, onClick, chapter }) {
  const show = useHitBoxes((s) => s.show);
  return (
    <mesh
      position={box.position}
      visible={show}
      onClick={onClick}
      {...hoverRing(chapter)}
    >
      <boxGeometry args={box.size} />
      <meshBasicMaterial color={BOX_COLOR} wireframe />
    </mesh>
  );
}
