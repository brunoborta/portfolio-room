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

function facing(mesh, camera) {
  const { center, normal, width, height } = worldPlane(mesh);
  return facingPose(center, normal, height, {
    fov: camera.fov,
    aspect: camera.aspect,
    width,
  });
}

// Camera pose for a named place, or null for "room" (the CameraRig keeps a
// fixed pose for it) and while the anchors it needs are not registered yet.
export function placePose(view, anchors, camera) {
  const { leftScreen, rightScreen, cristo } = anchors;
  const lens = { fov: camera.fov, aspect: camera.aspect, margin: 1.05 };

  switch (view) {
    case "os":
      return leftScreen ? facing(leftScreen, camera) : null;
    case "text":
      return rightScreen ? facing(rightScreen, camera) : null;
    case "desk": {
      if (!leftScreen || !rightScreen) return null;
      const towardCamera = worldPlane(leftScreen)
        .normal.add(worldPlane(rightScreen).normal)
        .normalize();
      return framePoints(
        [...screenCorners(leftScreen), ...screenCorners(rightScreen)],
        towardCamera,
        lens
      );
    }
    case "twoWorlds": {
      if (!rightScreen || !cristo) return null;
      const towardCamera = worldPlane(rightScreen).normal;
      return framePoints(
        [...screenCorners(rightScreen), ...boxCorners(cristo)],
        towardCamera,
        lens
      );
    }
    default:
      return null;
  }
}
