import { Box3, MathUtils, Vector3 } from "three";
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

// The phone's screen is a plane the bake script stood up through its
// object's rotation, so its geometry lies flat: its plane is read from its
// corners in world space instead. The camera comes at it from a little
// above, over the microphone arm in front of it.
function phonePlane(mesh) {
  const plane = planeFromQuad(
    mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  );
  plane.normal.addScaledVector(WORLD_UP, PHONE_LIFT).normalize();
  return plane;
}

// Square in front of a screen, tilted with it so it reads straight.
// `options` are facingPose's: how much of the view the screen fills, or
// whether it covers it.
function facing(plane, camera, options = {}) {
  const { center, normal, width, height, up } = plane;
  const pose = facingPose(center, normal, height, {
    fov: camera.fov,
    aspect: camera.aspect,
    width,
    ...options,
  });
  return { ...pose, up };
}

// The phone on the desk takes this much of the view in chapter 2, with a
// little of the desk around it.
const PHONE_FILL = 0.28;
// How far above the screen's own facing the camera comes at the phone.
const PHONE_LIFT = 0.4;
const WORLD_UP = new Vector3(0, 1, 0);

// On touch screens the chapter card takes the bottom of the screen: the
// phone and the Cristo are raised by this share of the view's height.
const CARD_ROOM = 0.24;

// Moves a pose down along its own up, so what it frames sits higher.
function lowered(pose, camera, share) {
  const distance = pose.position.distanceTo(pose.target);
  const viewHeight =
    2 * distance * Math.tan(MathUtils.degToRad(camera.fov) / 2);
  const down = pose.up.clone().multiplyScalar(-share * viewHeight);
  pose.position.add(down);
  pose.target.add(down);
  return pose;
}

// The Cristo view fits as if the window were at least this wide: backing
// off any further for a narrow window puts the chair in front of the desk.
// Narrower windows crop the sides instead.
const CRISTO_MIN_ASPECT = 2;
// Chapter 3 on touch screens frames the Cristo alone, with room around it,
// from this far above the monitor's facing: the desk's top then fills the
// view under it, and the chair and the desk's legs stay out.
const CRISTO_MARGIN = 1.2;
const CRISTO_LIFT = 1;
// And this far to the left, over the desk's length: the Cristo stands at
// the desk's right end, so straight on its edge and leg would show under it.
const CRISTO_SIDE = -0.6;

// Camera pose for a named place, or null for "room" (the CameraRig keeps a
// fixed pose for it) and while the anchors it needs are not registered yet.
export function placePose(view, anchors, camera) {
  const { leftScreen, rightScreen, cristo, phone } = anchors;
  const lens = { fov: camera.fov, aspect: camera.aspect, margin: 1.05 };

  switch (view) {
    case "os":
      return leftScreen ? facing(worldPlane(leftScreen), camera) : null;
    case "text":
    case "twoWorldsText":
      return rightScreen ? facing(worldPlane(rightScreen), camera) : null;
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
    case "phone":
      if (!phone) return null;
      return lowered(
        facing(phonePlane(phone), camera, { fill: PHONE_FILL }),
        camera,
        CARD_ROOM
      );
    case "phoneOs":
      return phone
        ? facing(phonePlane(phone), camera, { fill: 1, cover: true })
        : null;
    case "cristo": {
      if (!rightScreen || !cristo) return null;
      const { normal, up } = worldPlane(rightScreen);
      const left = new Vector3().crossVectors(normal, up);
      const from = normal
        .clone()
        .addScaledVector(WORLD_UP, CRISTO_LIFT)
        .addScaledVector(left, CRISTO_SIDE);
      const pose = framePoints(boxCorners(cristo), from.normalize(), {
        ...lens,
        margin: CRISTO_MARGIN,
        up,
      });
      return lowered(pose, camera, CARD_ROOM);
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
