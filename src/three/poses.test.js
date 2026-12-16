import { describe, expect, it } from "vitest";
import { Box3, MathUtils, PlaneGeometry, Vector3 } from "three";
import { planeFromQuad } from "./screenPlane";
import { facingPose, frameBox } from "./poses";

describe("planeFromQuad", () => {
  const geometry = new PlaneGeometry(2, 1).rotateY(Math.PI / 4);
  const plane = planeFromQuad(geometry);

  it("measures the quad", () => {
    expect(plane.width).toBeCloseTo(2, 6);
    expect(plane.height).toBeCloseTo(1, 6);
  });

  it("finds its center", () => {
    expect(plane.center.length()).toBeCloseTo(0, 6);
  });

  it("finds which way it faces", () => {
    expect(plane.yaw).toBeCloseTo(Math.PI / 4, 6);
    expect(plane.normal.x).toBeCloseTo(Math.SQRT1_2, 6);
    expect(plane.normal.z).toBeCloseTo(Math.SQRT1_2, 6);
  });
});

describe("facingPose", () => {
  const center = new Vector3(0, 0, 0);
  const normal = new Vector3(0, 0, 1);

  it("looks at the screen center", () => {
    const { target } = facingPose(center, normal, 1, { fov: 50 });
    expect(target.equals(center)).toBe(true);
  });

  it("backs off so the screen fills 90% of the view height", () => {
    const { position, target } = facingPose(center, normal, 1, {
      fov: 50,
      fill: 0.9,
    });
    const expected = 1 / 0.9 / (2 * Math.tan(MathUtils.degToRad(25)));
    expect(position.distanceTo(target)).toBeCloseTo(expected, 6);
    expect(position.x).toBeCloseTo(0, 6);
    expect(position.z).toBeGreaterThan(0);
  });
});

describe("frameBox", () => {
  const unit = new Box3(
    new Vector3(-0.5, -0.5, -0.5),
    new Vector3(0.5, 0.5, 0.5)
  );
  const options = { fov: 50, aspect: 16 / 9 };

  it("aims at the box center from the given side", () => {
    const box = unit.clone().translate(new Vector3(3, 1, 0));
    const { position, target } = frameBox(box, new Vector3(0, 0, 1), options);
    expect(target.toArray()).toEqual([3, 1, 0]);
    expect(position.z).toBeGreaterThan(0);
    expect(position.x).toBeCloseTo(3, 6);
  });

  it("backs off twice as far for a box twice as big", () => {
    const dir = new Vector3(0, 0, 1);
    const near = frameBox(unit, dir, options);
    const big = new Box3(
      unit.min.clone().multiplyScalar(2),
      unit.max.clone().multiplyScalar(2)
    );
    const far = frameBox(big, dir, options);
    expect(far.position.distanceTo(far.target)).toBeCloseTo(
      2 * near.position.distanceTo(near.target),
      6
    );
  });

  it("fits a narrow viewport by the horizontal field of view", () => {
    const dir = new Vector3(0, 0, 1);
    const wide = frameBox(unit, dir, { fov: 50, aspect: 2 });
    const narrow = frameBox(unit, dir, { fov: 50, aspect: 0.5 });
    expect(narrow.position.z).toBeGreaterThan(wide.position.z);
  });
});
