import { MathUtils, Sphere, Vector3 } from "three";

// Camera pose square in front of a screen, backed off so the screen's
// height fills `fill` of the vertical field of view (fov in degrees).
export function facingPose(center, normal, height, { fov, fill = 0.9 }) {
  const halfFov = MathUtils.degToRad(fov) / 2;
  const distance = height / fill / (2 * Math.tan(halfFov));
  return {
    position: center.clone().addScaledVector(normal, distance),
    target: center.clone(),
  };
}

// Camera pose that keeps the whole box in view, seen from `fromDir`
// (the direction from the box toward the camera).
export function frameBox(box, fromDir, { fov, aspect, margin = 1.15 }) {
  const sphere = box.getBoundingSphere(new Sphere());
  const vertical = MathUtils.degToRad(fov);
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * aspect);
  const halfAngle = Math.min(vertical, horizontal) / 2;
  const distance = (sphere.radius * margin) / Math.sin(halfAngle);
  return {
    position: sphere.center
      .clone()
      .addScaledVector(new Vector3().copy(fromDir).normalize(), distance),
    target: sphere.center.clone(),
  };
}
