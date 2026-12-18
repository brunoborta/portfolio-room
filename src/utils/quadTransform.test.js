import { describe, expect, it } from "vitest";
import { quadTransform } from "./quadTransform";

// Where the CSS matrix3d (column-major, transform-origin 0 0) puts a point.
function apply(m, x, y) {
  const w = m[3] * x + m[7] * y + m[15];
  return {
    x: (m[0] * x + m[4] * y + m[12]) / w,
    y: (m[1] * x + m[5] * y + m[13]) / w,
  };
}

const expectAt = (point, target) => {
  expect(point.x).toBeCloseTo(target.x, 6);
  expect(point.y).toBeCloseTo(target.y, 6);
};

describe("quadTransform", () => {
  it("lays a box onto a slanted quad corner to corner", () => {
    // A screen tilted away: narrower at the top.
    const corners = {
      topLeft: { x: 120, y: 80 },
      topRight: { x: 260, y: 90 },
      bottomLeft: { x: 100, y: 400 },
      bottomRight: { x: 290, y: 395 },
    };
    const m = quadTransform(320, 680, corners);
    expectAt(apply(m, 0, 0), corners.topLeft);
    expectAt(apply(m, 320, 0), corners.topRight);
    expectAt(apply(m, 0, 680), corners.bottomLeft);
    expectAt(apply(m, 320, 680), corners.bottomRight);
  });

  it("only scales and moves for an upright rectangle", () => {
    const m = quadTransform(100, 200, {
      topLeft: { x: 10, y: 20 },
      topRight: { x: 60, y: 20 },
      bottomLeft: { x: 10, y: 120 },
      bottomRight: { x: 60, y: 120 },
    });
    expectAt(apply(m, 50, 100), { x: 35, y: 70 });
    expect(m[3]).toBeCloseTo(0, 9);
    expect(m[7]).toBeCloseTo(0, 9);
  });
});
