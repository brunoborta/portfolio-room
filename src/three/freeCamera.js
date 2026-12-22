// #debug's free camera: while on, the orbit controls move the camera, so
// the CameraRig and the mouse parallax leave it alone. Read each frame.
export const freeCamera = { on: false };

// The camera's place and aim, rounded, as a line to paste.
export function describePose(position, target) {
  const round = (v) => v.toArray().map((n) => +n.toFixed(2));
  return `position ${JSON.stringify(round(position))} target ${JSON.stringify(round(target))}`;
}
