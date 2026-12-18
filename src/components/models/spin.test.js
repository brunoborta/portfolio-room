import { describe, expect, it } from "vitest";
import { spinTarget } from "./spin";

const TURN = 2 * Math.PI;
const REST = Math.PI / 4;
// How far an angle is from the rest pose, ignoring whole turns.
const offRest = (angle) => {
  const off = (((angle - REST) % TURN) + TURN) % TURN;
  return Math.min(off, TURN - off);
};

describe("spinTarget", () => {
  it("turns once from rest", () => {
    expect(spinTarget(REST, REST)).toBeCloseTo(REST + TURN);
  });

  it("always ends on the rest pose, whatever the angle it starts from", () => {
    for (const angle of [REST + 0.3, REST + TURN + 0.07, REST - 0.2, 10.123]) {
      expect(offRest(spinTarget(angle, REST))).toBeCloseTo(0);
    }
  });

  it("goes forward at least most of a turn", () => {
    for (const angle of [REST + 0.3, REST + TURN - 0.05, REST + 3 * TURN]) {
      expect(spinTarget(angle, REST) - angle).toBeGreaterThan(TURN * 0.9);
    }
  });

  // Clicked again mid-overshoot, 30 times: no drift.
  it("comes back straight after many clicks mid-spin", () => {
    let angle = REST;
    for (let click = 0; click < 30; click++) {
      const target = spinTarget(angle, REST);
      angle = target + (click % 3 === 0 ? 0.21 : -0.13);
    }
    expect(offRest(spinTarget(angle, REST))).toBeCloseTo(0);
  });
});
