import { Box3, Sphere, Vector3 } from "three";

// Splits an indexed geometry in two by height: the triangles wholly above
// `y`, and the rest. Both keep every attribute (the lightmap's UVs too), so
// each part still looks exactly as it did. Each is bounded by its own
// corners only: three would bound it by every vertex it carries, and the
// cursor's ring and the raycaster go by that box.
export function splitByHeight(geometry, y) {
  const positions = geometry.attributes.position;
  const index = geometry.index.array;
  const above = [];
  const below = [];
  for (let i = 0; i < index.length; i += 3) {
    const corners = [index[i], index[i + 1], index[i + 2]];
    const part = corners.every((c) => positions.getY(c) > y) ? above : below;
    part.push(...corners);
  }
  const part = (indices) => {
    const piece = geometry.clone();
    piece.setIndex(indices);
    const box = new Box3();
    const corner = new Vector3();
    for (const i of indices)
      box.expandByPoint(corner.fromBufferAttribute(positions, i));
    piece.boundingBox = box;
    piece.boundingSphere = box.getBoundingSphere(new Sphere());
    return piece;
  };
  return { above: part(above), below: part(below) };
}
