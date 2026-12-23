import { Box3, Vector3 } from "three";

// The box round the named parts, in their parent's space: a solid stand-in
// that is hovered and clicked for them, so the pointer doesn't drop in the
// gaps between parts and the cursor's ring holds still while they move.
export function boxAround(nodes, names) {
  const box = new Box3();
  for (const name of names) {
    const node = nodes[name];
    node.geometry.computeBoundingBox();
    node.updateMatrix();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrix));
  }
  return {
    size: box.getSize(new Vector3()).toArray(),
    position: box.getCenter(new Vector3()).toArray(),
  };
}

// The box round one part's shape in its own space, for a part that sits
// turned: placed with the part's position, turn and scale, it hugs it.
export function boxOfShape({ geometry }) {
  geometry.computeBoundingBox();
  return {
    size: geometry.boundingBox.getSize(new Vector3()).toArray(),
    position: geometry.boundingBox.getCenter(new Vector3()).toArray(),
  };
}
