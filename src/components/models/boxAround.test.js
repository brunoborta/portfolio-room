import { describe, expect, it } from "vitest";
import { BoxGeometry, Mesh } from "three";
import { boxAround, boxOfShape } from "./boxAround";

const part = (size, [x, y, z], turn = 0) => {
  const mesh = new Mesh(new BoxGeometry(...size));
  mesh.position.set(x, y, z);
  mesh.rotation.y = turn;
  return mesh;
};

describe("boxAround", () => {
  it("wraps the named parts where they sit in their parent", () => {
    const nodes = {
      Body: part([2, 1, 1], [0, 0.5, 0]),
      Top: part([1, 1, 1], [0.5, 1.5, 0]),
      Stand: part([4, 4, 4], [10, 0, 0]),
    };
    const { size, position } = boxAround(nodes, ["Body", "Top"]);
    expect(size).toEqual([2, 2, 1]);
    expect(position).toEqual([0, 1, 0]);
  });

  // A part turned in its parent counts as it sits, turned.
  it("counts a part as it is turned", () => {
    const { size } = boxAround(
      { Seat: part([2, 1, 1], [0, 0, 0], Math.PI / 2) },
      ["Seat"]
    );
    expect(size[0]).toBeCloseTo(1);
    expect(size[2]).toBeCloseTo(2);
  });
});

// For a part that sits turned: the box in its own space, to be turned
// with it, hugs it instead of growing to hold it at an angle.
describe("boxOfShape", () => {
  it("wraps a part's shape in its own space, however it sits", () => {
    const seat = part([2, 1, 1], [5, 0, 0], Math.PI / 4);
    seat.geometry.translate(0, 0.5, 0);
    const { size, position } = boxOfShape(seat);
    expect(size).toEqual([2, 1, 1]);
    expect(position).toEqual([0, 0.5, 0]);
  });
});
