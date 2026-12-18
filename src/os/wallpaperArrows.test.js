import { describe, expect, it } from "vitest";
import { arrowField } from "./wallpaperArrows";

const center = { x: 512, y: 261 };
const options = { rings: 6, perRing: 14, width: 1024, height: 522 };

describe("arrowField", () => {
  const arrows = arrowField(center, options);

  it("makes a crowd of arrows", () => {
    expect(arrows.length).toBeGreaterThan(40);
  });

  it("points every arrow at the center", () => {
    for (const { x, y, angle } of arrows) {
      expect(angle).toBeCloseTo(Math.atan2(center.y - y, center.x - x), 9);
    }
  });

  it("leaves room around the center for the icon", () => {
    for (const { x, y } of arrows) {
      expect(Math.hypot(x - center.x, y - center.y)).toBeGreaterThanOrEqual(90);
    }
  });

  it("keeps every arrow on the desktop", () => {
    for (const { x, y } of arrows) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(options.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(options.height);
    }
  });
});
