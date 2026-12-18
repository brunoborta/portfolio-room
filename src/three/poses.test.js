import { describe, expect, it } from "vitest";
import { Box3, MathUtils, PlaneGeometry, Vector3 } from "three";
import { planeFromQuad } from "./screenPlane";
import { backOffFor, facingPose, frameBox, framePoints } from "./poses";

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

describe("facingPose covering the view", () => {
  // Entering the phone: its screen grows past every edge of the view.
  it("comes close enough that the screen covers the whole view", () => {
    for (const aspect of [16 / 9, 0.46]) {
      const { position, target } = facingPose(
        new Vector3(),
        new Vector3(0, 0, 1),
        2,
        { fov: 50, width: 1, aspect, fill: 1, cover: true }
      );
      const distance = position.distanceTo(target);
      const viewHeight = 2 * distance * Math.tan(MathUtils.degToRad(25));
      expect(viewHeight).toBeLessThanOrEqual(2 + 1e-9);
      expect(viewHeight * aspect).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
});

describe("facingPose on a narrow viewport", () => {
  it("backs off further so a wide screen still fits side to side", () => {
    const center = new Vector3(0, 0, 0);
    const normal = new Vector3(0, 0, 1);
    const tall = facingPose(center, normal, 1, { fov: 50 });
    const narrow = facingPose(center, normal, 1, {
      fov: 50,
      width: 2,
      aspect: 0.5,
    });
    expect(narrow.position.z).toBeGreaterThan(tall.position.z);
  });

  it("keeps the height fit when the width already fits", () => {
    const center = new Vector3(0, 0, 0);
    const normal = new Vector3(0, 0, 1);
    const tall = facingPose(center, normal, 1, { fov: 50 });
    const wide = facingPose(center, normal, 1, {
      fov: 50,
      width: 1,
      aspect: 3,
    });
    expect(wide.position.z).toBeCloseTo(tall.position.z, 6);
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

  it("fits a wide, flat box tightly instead of by its bounding sphere", () => {
    // Two monitors side by side: 3 wide, 0.8 tall, nearly flat.
    const monitors = new Box3(
      new Vector3(-1.5, -0.4, -0.05),
      new Vector3(1.5, 0.4, 0.05)
    );
    const { position, target } = frameBox(monitors, new Vector3(0, 0, 1), {
      fov: 50,
      aspect: 2,
      margin: 1,
    });
    // Width decides: half width 1.5 over tan(half horizontal fov), plus the
    // box's half depth in front of the target.
    const halfH = Math.atan(Math.tan(MathUtils.degToRad(25)) * 2);
    const expected = 1.5 / Math.tan(halfH) + 0.05;
    expect(position.distanceTo(target)).toBeCloseTo(expected, 6);
  });

  it("fits a narrow viewport by the horizontal field of view", () => {
    const dir = new Vector3(0, 0, 1);
    const wide = frameBox(unit, dir, { fov: 50, aspect: 2 });
    const narrow = frameBox(unit, dir, { fov: 50, aspect: 0.5 });
    expect(narrow.position.z).toBeGreaterThan(wide.position.z);
  });
});

describe("framePoints", () => {
  it("fits rotated screens by their real corners, not a world box", () => {
    // A 2-wide quad turned 45 degrees: its world box is much deeper and
    // wider than the quad itself when seen along its own normal.
    const quad = new PlaneGeometry(2, 1).rotateY(Math.PI / 4);
    const points = [];
    const position = quad.attributes.position;
    for (let i = 0; i < position.count; i++) {
      points.push(new Vector3().fromBufferAttribute(position, i));
    }
    const facing = new Vector3(Math.SQRT1_2, 0, Math.SQRT1_2);
    const lens = { fov: 50, aspect: 2, margin: 1 };
    const tight = framePoints(points, facing, lens);
    const loose = frameBox(new Box3().setFromPoints(points), facing, lens);
    expect(tight.position.distanceTo(tight.target)).toBeLessThan(
      loose.position.distanceTo(loose.target) * 0.8
    );
  });
});

describe("backOffFor", () => {
  const position = new Vector3(0, 0, 10);
  const target = new Vector3(0, 0, 0);
  const halfWidth = (aspect, distance) =>
    Math.tan(Math.atan(Math.tan(MathUtils.degToRad(25)) * aspect)) * distance;

  it("leaves a wide enough view where it is", () => {
    const moved = backOffFor(position, target, 1.8, 1.25);
    expect(moved.equals(position)).toBe(true);
  });

  it("backs a narrow view off until it is as wide as the reference", () => {
    const moved = backOffFor(position, target, 0.5, 1.25);
    expect(halfWidth(0.5, moved.distanceTo(target))).toBeCloseTo(
      halfWidth(1.25, 10),
      6
    );
  });

  it("keeps the line of sight", () => {
    const from = new Vector3(1, 2, 3);
    const moved = backOffFor(from, target, 0.5, 1.25);
    expect(moved.clone().normalize().dot(from.clone().normalize())).toBeCloseTo(
      1,
      6
    );
  });
});
