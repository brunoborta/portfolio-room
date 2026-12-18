import { describe, expect, it } from "vitest";
import { crush, photoSize } from "./lowRes";

describe("photoSize", () => {
  it("shrinks the longer side to 80 pixels, pixel art like the icons", () => {
    expect(photoSize(1600, 1200)).toEqual({ w: 80, h: 60 });
    expect(photoSize(900, 1600)).toEqual({ w: 45, h: 80 });
  });

  it("never enlarges a small picture", () => {
    expect(photoSize(60, 40)).toEqual({ w: 60, h: 40 });
  });
});

describe("crush", () => {
  it("leaves 10 shades per channel by default", () => {
    const data = new Uint8ClampedArray(
      Array.from({ length: 256 }, (_, v) => [v, v, v, 255]).flat()
    );
    crush(data);
    expect(new Set(data.filter((_, i) => i % 4 === 0)).size).toBe(10);
  });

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
