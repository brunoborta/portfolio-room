import { Vector3 } from "three";

// Center, size and facing of a flat four-vertex quad, in the mesh's local
// space. The monitors in Table.gltf are such quads.
export function planeFromQuad(geometry) {
  const { position, normal: normals } = geometry.attributes;
  const points = [];
  for (let i = 0; i < position.count; i++) {
    points.push(new Vector3().fromBufferAttribute(position, i));
  }

  const center = points
    .reduce((sum, p) => sum.add(p), new Vector3())
    .divideScalar(points.length);
  const normal = new Vector3().fromBufferAttribute(normals, 0).normalize();

  const byHeight = [...points].sort((a, b) => a.y - b.y);
  const [bottomA, bottomB] = byHeight;
  const top = byHeight.slice(2);
  const width = bottomA.distanceTo(bottomB);
  const height = Math.min(...top.map((p) => bottomA.distanceTo(p)));
  // From the bottom edge's middle to the top edge's, square to the normal:
  // the screen's own up, which leans with the monitor.
  const up = top[0]
    .clone()
    .add(top[1])
    .sub(bottomA)
    .sub(bottomB)
    .projectOnPlane(normal)
    .normalize();

  return {
    center,
    normal,
    width,
    height,
    up,
    yaw: Math.atan2(normal.x, normal.z),
  };
}
