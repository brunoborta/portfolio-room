import { describe, expect, it } from "vitest";
import { BoxGeometry, Mesh, PerspectiveCamera } from "three";
import { cornerRadii, ringAround, shapeAround } from "./ring";

const camera = new PerspectiveCamera(50, 2, 0.1, 100);
camera.position.set(0, 0, 10);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const size = { width: 800, height: 400 };

describe("ringAround", () => {
  it("centres the ring on an object in the middle of the view", () => {
    const ring = ringAround(new Mesh(new BoxGeometry(1, 1, 1)), camera, size);
    expect(ring.x).toBeCloseTo(400, 3);
    expect(ring.y).toBeCloseTo(200, 3);
  });

  it("sits on an object to the right and above, in page pixels", () => {
    const box = new Mesh(new BoxGeometry(1, 1, 1));
    box.position.set(2, 1, 0);
    box.updateMatrixWorld();
    const ring = ringAround(box, camera, size);
    expect(ring.x).toBeGreaterThan(400);
    expect(ring.y).toBeLessThan(200);
  });

  it("grows with the object and leaves room around it", () => {
    const small = ringAround(new Mesh(new BoxGeometry(1, 1, 1)), camera, size);
    const big = ringAround(new Mesh(new BoxGeometry(2, 2, 2)), camera, size);
    expect(big.radius).toBeGreaterThan(small.radius * 1.5);
    // A 1-unit cube 10 away fills about 1/9 of the 400 px height: the ring
    // clears its corners.
    expect(small.radius).toBeGreaterThan((400 / 9 / 2) * Math.SQRT2);
  });
});

describe("shapeAround", () => {
  const rect = { left: 100, top: 100, width: 36, height: 36 };

  it("rings a round button with a circle a gap wider", () => {
    const shape = shapeAround(rect, [18, 18, 18, 18], 6);
    expect(shape).toEqual({
      x: 118,
      y: 118,
      width: 48,
      height: 48,
      radii: [24, 24, 24, 24],
    });
  });

  it("follows each corner of a tab's border", () => {
    const tab = { left: 0, top: 50, width: 40, height: 64 };
    const shape = shapeAround(tab, [0, 16, 16, 0], 6);
    expect(shape.width).toBe(52);
    expect(shape.height).toBe(76);
    expect(shape.radii).toEqual([6, 22, 22, 6]);
  });
});

describe("cornerRadii", () => {
  const style = (tl, tr, br, bl) => ({
    borderTopLeftRadius: tl,
    borderTopRightRadius: tr,
    borderBottomRightRadius: br,
    borderBottomLeftRadius: bl,
  });

  it("reads pixels", () => {
    const radii = cornerRadii(style("0px", "16px", "16px", "0px"), {
      width: 40,
      height: 64,
    });
    expect(radii).toEqual([0, 16, 16, 0]);
  });

  it("turns 50% into a circle's radius", () => {
    const radii = cornerRadii(style("50%", "50%", "50%", "50%"), {
      width: 36,
      height: 36,
    });
    expect(radii).toEqual([18, 18, 18, 18]);
  });

  it("caps a pill's huge radius at half its height", () => {
    const radii = cornerRadii(style("999px", "999px", "999px", "999px"), {
      width: 64,
      height: 32,
    });
    expect(radii).toEqual([16, 16, 16, 16]);
  });
});
