import { describe, expect, it } from "vitest";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { splitByHeight } from "./splitByHeight";

// Two triangles, one high and one low, sharing nothing.
const twoTriangles = () => {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      [0, 1, 0, 1, 1, 0, 0, 2, 0, 0, -1, 0, 1, -1, 0, 0, 0.5, 0],
      3
    )
  );
  geometry.setIndex([0, 1, 2, 3, 4, 5]);
  return geometry;
};

describe("splitByHeight", () => {
  it("puts the triangles wholly above the height on one side", () => {
    const { above, below } = splitByHeight(twoTriangles(), 0);
    expect(Array.from(above.index.array)).toEqual([0, 1, 2]);
    expect(Array.from(below.index.array)).toEqual([3, 4, 5]);
  });

  it("keeps a triangle that crosses the height below", () => {
    const { above, below } = splitByHeight(twoTriangles(), 0.8);
    expect(Array.from(above.index.array)).toEqual([0, 1, 2]);
    expect(Array.from(below.index.array)).toEqual([3, 4, 5]);
    const { above: none } = splitByHeight(twoTriangles(), 1.5);
    expect(none.index.count).toBe(0);
  });

  // The cursor's ring is drawn around an object's box: a part must not keep
  // the whole geometry's.
  it("bounds each part by its own corners", () => {
    const { above, below } = splitByHeight(twoTriangles(), 0);
    expect(above.boundingBox.min.y).toBe(1);
    expect(above.boundingBox.max.y).toBe(2);
    expect(below.boundingBox.min.y).toBe(-1);
    expect(below.boundingBox.max.y).toBe(0.5);
    expect(above.boundingSphere.center.y).toBe(1.5);
  });

  it("leaves the original geometry alone", () => {
    const geometry = twoTriangles();
    splitByHeight(geometry, 0);
    expect(geometry.index.count).toBe(6);
  });
});
