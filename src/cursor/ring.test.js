import { describe, expect, it } from "vitest";
import { BoxGeometry, Mesh, PerspectiveCamera } from "three";
import { ringAround } from "./ring";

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
