import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { describePose } from "./freeCamera";

describe("describePose", () => {
  it("rounds the camera's place and aim to a line to paste", () => {
    expect(
      describePose(
        new Vector3(0.281, 7.6849, 13.5),
        new Vector3(-0.5, 3, -2.504)
      )
    ).toBe("position [0.28,7.68,13.5] target [-0.5,3,-2.5]");
  });
});
