import { describe, expect, it } from "vitest";
import { crush, photoSize } from "./lowRes";

describe("photoSize", () => {
  it("shrinks the longer side to an early-2000s phone camera's", () => {
    expect(photoSize(1600, 1200)).toEqual({ w: 176, h: 132 });
    expect(photoSize(900, 1600)).toEqual({ w: 99, h: 176 });
  });

  it("never enlarges a small picture", () => {
    expect(photoSize(120, 80)).toEqual({ w: 120, h: 80 });
  });
});

describe("crush", () => {
  it("leaves few shades per channel, and the alpha alone", () => {
    const data = new Uint8ClampedArray(
      Array.from({ length: 256 }, (_, v) => [v, v, v, 77]).flat()
    );
    crush(data, 8);
    const shades = new Set(data.filter((_, i) => i % 4 === 0));
    expect(shades.size).toBe(8);
    expect(data.filter((_, i) => i % 4 === 3).every((a) => a === 77)).toBe(
      true
    );
  });

  it("keeps black black and white white", () => {
    const data = new Uint8ClampedArray([0, 255, 0, 255]);
    crush(data, 8);
    expect([...data]).toEqual([0, 255, 0, 255]);
  });
});
