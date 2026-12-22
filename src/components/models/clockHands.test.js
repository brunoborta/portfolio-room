import { describe, expect, it } from "vitest";
import { clockHands } from "./clockHands";

const at = (hours, minutes) => new Date(2026, 11, 22, hours, minutes);
const TURN = 2 * Math.PI;

describe("clockHands", () => {
  it("points the hands at the time, on a 12-hour face", () => {
    expect(clockHands(at(15, 0))).toEqual({
      hourRotation: 3 * (TURN / 12),
      minuteRotation: 0,
    });
    expect(clockHands(at(3, 30)).hourRotation).toBeCloseTo(3.5 * (TURN / 12));
    expect(clockHands(at(3, 30)).minuteRotation).toBeCloseTo(TURN / 2);
  });

  it("winds them on by hours: the minute hand turns once an hour", () => {
    const now = clockHands(at(10, 20));
    const later = clockHands(at(10, 20), 1);
    expect(later.minuteRotation - now.minuteRotation).toBeCloseTo(TURN);
    expect(later.hourRotation - now.hourRotation).toBeCloseTo(TURN / 12);
  });

  it("is back where it was after twelve hours", () => {
    const now = clockHands(at(10, 20));
    const later = clockHands(at(10, 20), 12);
    expect(later.hourRotation - now.hourRotation).toBeCloseTo(TURN);
    expect(later.minuteRotation - now.minuteRotation).toBeCloseTo(12 * TURN);
  });
});
