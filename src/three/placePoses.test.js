import { describe, expect, it } from "vitest";
import {
  BoxGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Vector3,
} from "three";
import { placePose } from "./placePoses";

// Two screens side by side facing +Z, inside a scaled, shifted parent,
// like the monitors inside the Table group.
function makeScene() {
  const parent = new Group();
  parent.position.set(10, 2, 0);
  parent.scale.setScalar(0.5);

  const leftScreen = new Mesh(new PlaneGeometry(2, 1));
  leftScreen.position.set(-1.5, 0, 0);
  const rightScreen = new Mesh(new PlaneGeometry(2, 1));
  rightScreen.position.set(1.5, 0, 0);
  const cristo = new Mesh(new BoxGeometry(0.5, 1, 0.5));
  cristo.position.set(4, 0, 0);

  parent.add(leftScreen, rightScreen, cristo);
  parent.updateMatrixWorld(true);
  return { leftScreen, rightScreen, cristo };
}

const camera = new PerspectiveCamera(50, 16 / 9);
const anchors = makeScene();

describe("placePose", () => {
  it("has no pose for the room, which the scroll timeline drives", () => {
    expect(placePose("room", anchors, camera)).toBeNull();
  });

  it("has no pose until the anchors are registered", () => {
    expect(
      placePose("os", { leftScreen: null, rightScreen: null }, camera)
    ).toBeNull();
  });

  it("looks straight at the left screen for the OS", () => {
    const { position, target } = placePose("os", anchors, camera);
    expect(target.x).toBeCloseTo(10 - 0.75, 6);
    expect(target.y).toBeCloseTo(2, 6);
    expect(position.x).toBeCloseTo(target.x, 6);
    expect(position.z).toBeGreaterThan(target.z);
  });

  it("looks straight at the right screen for the text", () => {
    const { target } = placePose("text", anchors, camera);
    expect(target.x).toBeCloseTo(10 + 0.75, 6);
  });

  it("frames both screens from further back for the desk", () => {
    const desk = placePose("desk", anchors, camera);
    const os = placePose("os", anchors, camera);
    expect(desk.target.x).toBeCloseTo(10, 6);
    expect(desk.position.distanceTo(desk.target)).toBeGreaterThan(
      os.position.distanceTo(os.target)
    );
  });

  it("frames the right screen together with the Cristo", () => {
    const { target } = placePose("twoWorlds", anchors, camera);
    expect(target.x).toBeGreaterThan(10 + 0.75);
    expect(target.x).toBeLessThan(10 + 2);
  });

  // In a narrow window it crops the sides rather than backing off until the
  // chair stands in front of it.
  it("frames the Cristo no further back in a narrow window", () => {
    const wide = placePose("twoWorlds", anchors, new PerspectiveCamera(50, 2));
    const narrow = placePose(
      "twoWorlds",
      anchors,
      new PerspectiveCamera(50, 1.2)
    );
    expect(narrow.position.distanceTo(wide.position)).toBeCloseTo(0, 6);
  });

  it("zooms from the Cristo onto the right screen, as the text does", () => {
    const zoom = placePose("twoWorldsText", anchors, camera);
    const text = placePose("text", anchors, camera);
    expect(zoom.position.distanceTo(text.position)).toBeCloseTo(0, 6);
  });

  it("returns fresh vectors the caller may tween", () => {
    const a = placePose("os", anchors, camera);
    const b = placePose("os", anchors, camera);
    expect(a.position).not.toBe(b.position);
    expect(a.position).toBeInstanceOf(Vector3);
  });

  it("keeps the camera upright in front of a level screen", () => {
    const { up } = placePose("os", anchors, camera);
    expect(up.x).toBeCloseTo(0, 6);
    expect(up.y).toBeCloseTo(1, 6);
  });

  // The monitors on the desk lean a little in their own plane: the camera
  // tilts with them, so the person sees the screen straight.
  describe("with the screens rolled in their own plane", () => {
    const roll = 0.08;
    const rolled = makeScene();
    rolled.leftScreen.rotation.z = roll;
    rolled.rightScreen.rotation.z = -roll;
    rolled.leftScreen.parent.updateMatrixWorld(true);
    const tilt = (up) => Math.atan2(-up.x, up.y);

    it("tilts with the left screen for the OS", () => {
      expect(tilt(placePose("os", rolled, camera).up)).toBeCloseTo(roll, 6);
    });

    it("tilts with the right screen for the text and the Two Worlds", () => {
      expect(tilt(placePose("text", rolled, camera).up)).toBeCloseTo(-roll, 6);
      expect(tilt(placePose("twoWorlds", rolled, camera).up)).toBeCloseTo(
        -roll,
        6
      );
    });

    it("splits the difference for the desk", () => {
      expect(tilt(placePose("desk", rolled, camera).up)).toBeCloseTo(0, 6);
    });
  });
});
