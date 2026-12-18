import { Box3, Vector3 } from "three";
import { planeFromQuad } from "./screenPlane";
import { facingPose, framePoints } from "./poses";

const localPlanes = new WeakMap();

// A screen's plane in world space, from its mesh's current transform.
function worldPlane(mesh) {
  if (!localPlanes.has(mesh.geometry)) {
    localPlanes.set(mesh.geometry, planeFromQuad(mesh.geometry));
  }
  const plane = localPlanes.get(mesh.geometry);
  const matrix = mesh.matrixWorld;
  const scale = new Vector3().setFromMatrixScale(matrix);
  return {
    center: plane.center.clone().applyMatrix4(matrix),
    normal: plane.normal.clone().transformDirection(matrix),
    up: plane.up.clone().transformDirection(matrix),
    width: plane.width * scale.x,
    height: plane.height * scale.y,
  };
}

// The screen quad's own corners in world space.
function screenCorners(mesh) {
  const position = mesh.geometry.attributes.position;
  const points = [];
  for (let i = 0; i < position.count; i++) {
    points.push(
      new Vector3()
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld)
    );
  }
  return points;
}

function boxCorners(object) {
  const { min, max } = new Box3().setFromObject(object);
  const points = [];
  for (const x of [min.x, max.x])
    for (const y of [min.y, max.y])
      for (const z of [min.z, max.z]) points.push(new Vector3(x, y, z));
  return points;
}

// Square in front of a screen, tilted with it so it reads straight.
function facing(mesh, camera) {
  const { center, normal, width, height, up } = worldPlane(mesh);
  const pose = facingPose(center, normal, height, {
    fov: camera.fov,
    aspect: camera.aspect,
    width,
  });
  return { ...pose, up };
}

// The Cristo view fits as if the window were at least this wide: backing
// off any further for a narrow window puts the chair in front of the desk.
// Narrower windows crop the sides instead.
const CRISTO_MIN_ASPECT = 2;

// Camera pose for a named place, or null for "room" (the CameraRig keeps a
// fixed pose for it) and while the anchors it needs are not registered yet.
export function placePose(view, anchors, camera) {
  const { leftScreen, rightScreen, cristo } = anchors;
  const lens = { fov: camera.fov, aspect: camera.aspect, margin: 1.05 };

  switch (view) {
    case "os":
      return leftScreen ? facing(leftScreen, camera) : null;
    case "text":
    case "twoWorldsText":
      return rightScreen ? facing(rightScreen, camera) : null;
    case "desk": {
      if (!leftScreen || !rightScreen) return null;
      const left = worldPlane(leftScreen);
      const right = worldPlane(rightScreen);
      const towardCamera = left.normal.add(right.normal).normalize();
      // Halfway between the two screens' tilts.
      const up = left.up.add(right.up).normalize();
      return framePoints(
        [...screenCorners(leftScreen), ...screenCorners(rightScreen)],
        towardCamera,
        { ...lens, up }
      );
    }
    case "twoWorlds": {
      if (!rightScreen || !cristo) return null;
      const { normal, up } = worldPlane(rightScreen);
      return framePoints(
        [...screenCorners(rightScreen), ...boxCorners(cristo)],
        normal,
        { ...lens, aspect: Math.max(lens.aspect, CRISTO_MIN_ASPECT), up }
      );
    }
    default:
      return null;
  }
}
