import { describe, expect, it } from "vitest";
import { streak } from "./streak";

describe("streak", () => {
  it("is done at the count, each hit within the gap of the one before", () => {
    const hit = streak(3, 1000);
    expect(hit(0)).toBe(false);
    expect(hit(900)).toBe(false);
    expect(hit(1800)).toBe(true);
  });

  it("starts over after a longer pause", () => {
    const hit = streak(3, 1000);
    hit(0);
    hit(500);
    expect(hit(2000)).toBe(false);
    expect(hit(2500)).toBe(false);
    expect(hit(3000)).toBe(true);
  });

  it("starts over once done", () => {
    const hit = streak(2, 1000);
    hit(0);
    expect(hit(100)).toBe(true);
    expect(hit(200)).toBe(false);
  });
});
