import { Box3, Vector3 } from "three";

// Room around the object, in pixels, so the ring clears it.
const PADDING = 1.1;
const GAP = 6;

// The circle, in pixels from the canvas's top-left corner, that rings
// `object` as `camera` sees it on a canvas of `size`.
export function ringAround(object, camera, { width, height }) {
  const { min, max } = new Box3().setFromObject(object);
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  const corner = new Vector3();
  for (const x of [min.x, max.x])
    for (const y of [min.y, max.y])
      for (const z of [min.z, max.z]) {
        corner.set(x, y, z).project(camera);
        const px = ((corner.x + 1) / 2) * width;
        const py = ((1 - corner.y) / 2) * height;
        left = Math.min(left, px);
        right = Math.max(right, px);
        top = Math.min(top, py);
        bottom = Math.max(bottom, py);
      }
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    radius: (Math.hypot(right - left, bottom - top) / 2) * PADDING + GAP,
  };
}
