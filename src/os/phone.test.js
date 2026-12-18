import { describe, expect, it } from "vitest";
import { PHONE, phoneWindow } from "./phone";

describe("phoneWindow", () => {
  const { size, scale } = phoneWindow(496);

  it("is as tall as it may be", () => {
    expect(size.h).toBe(496);
  });

  // Title bar, gap and padding come off the window; what is left shows the
  // phone's screen, scaled down whole.
  it("leaves room for exactly a scaled-down phone screen", () => {
    const body = { w: size.w - 14, h: size.h - 48 };
    expect(body.h).toBeCloseTo(PHONE.height * scale, 6);
    expect(Math.abs(body.w - PHONE.width * scale)).toBeLessThan(1);
  });
});
