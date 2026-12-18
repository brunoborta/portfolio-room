import { MathUtils, Vector3 } from "three";

// Camera pose square in front of a screen, backed off so the screen fills
// `fill` of the view (fov in degrees). Height always fits; pass width and
// aspect to also fit a wide screen in a narrow viewport.
export function facingPose(
  center,
  normal,
  height,
  { fov, fill = 0.9, width = 0, aspect = Infinity, cover = false }
) {
  const halfV = MathUtils.degToRad(fov) / 2;
  const halfH = Math.atan(Math.tan(halfV) * aspect);
  // Fit: the whole screen in view. Cover: the screen past every edge.
  const distance = (cover ? Math.min : Math.max)(
    height / fill / (2 * Math.tan(halfV)),
    width / fill / (2 * Math.tan(halfH))
  );
  return {
    position: center.clone().addScaledVector(normal, distance),
    target: center.clone(),
  };
}

// Camera pose that keeps every point in view, seen from `fromDir` (the
// direction from the points toward the camera), with the camera's up toward
// `up` (world up by default). Points are measured along the camera's own
// right/up axes, so wide flat things fit snugly.
export function framePoints(
  points,
  fromDir,
  { fov, aspect, margin = 1.15, up: upHint = null }
) {
  const center = points
    .reduce((sum, p) => sum.add(p), new Vector3())
    .divideScalar(points.length);
  const back = new Vector3().copy(fromDir).normalize();
  const worldUp =
    upHint ?? (Math.abs(back.y) > 0.99 ? new Vector3(0, 0, 1) : UP);
  const right = new Vector3().crossVectors(worldUp, back).normalize();
  const up = new Vector3().crossVectors(back, right);

  let halfWidth = 0;
  let halfHeight = 0;
  let halfDepth = 0;
  for (const point of points) {
    const offset = point.clone().sub(center);
    halfWidth = Math.max(halfWidth, Math.abs(offset.dot(right)));
    halfHeight = Math.max(halfHeight, Math.abs(offset.dot(up)));
    halfDepth = Math.max(halfDepth, offset.dot(back));
  }

  const halfV = MathUtils.degToRad(fov) / 2;
  const halfH = Math.atan(Math.tan(halfV) * aspect);
  const distance =
    Math.max(halfWidth / Math.tan(halfH), halfHeight / Math.tan(halfV)) *
      margin +
    halfDepth;

  return {
    position: center.clone().addScaledVector(back, distance),
    target: center,
    up,
  };
}

export const frameBox = (box, fromDir, lens) =>
  framePoints(corners(box), fromDir, lens);

const UP = new Vector3(0, 1, 0);

function corners({ min, max }) {
  const result = [];
  for (const x of [min.x, max.x])
    for (const y of [min.y, max.y])
      for (const z of [min.z, max.z]) result.push(new Vector3(x, y, z));
  return result;
}

// A fixed pose framed for a window at least `minAspect` wide. A narrower
// window backs the camera off along its line of sight until it sees as
// much width as that window would: the width seen grows with the distance
// and with the aspect alike.
export function backOffFor(position, target, aspect, minAspect) {
  if (aspect >= minAspect) return position.clone();
  return target.clone().lerp(position, minAspect / aspect);
}
