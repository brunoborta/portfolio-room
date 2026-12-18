import { describe, expect, it } from "vitest";
import { scrollThumb } from "./scrollThumb";

describe("scrollThumb", () => {
  it("is not there when everything fits", () => {
    expect(
      scrollThumb({ scrollTop: 0, scrollHeight: 300, clientHeight: 300 }, 280)
    ).toBeNull();
  });

  it("is as long as the share of the text in view, at the top to start", () => {
    const thumb = scrollThumb(
      { scrollTop: 0, scrollHeight: 900, clientHeight: 300 },
      300
    );
    expect(thumb.height).toBeCloseTo(100, 6);
    expect(thumb.top).toBe(0);
    expect(thumb.atEnd).toBe(false);
  });

  it("reaches the bottom of the track at the end of the text", () => {
    const thumb = scrollThumb(
      { scrollTop: 600, scrollHeight: 900, clientHeight: 300 },
      300
    );
    expect(thumb.top).toBeCloseTo(200, 6);
    expect(thumb.atEnd).toBe(true);
  });

  it("stays long enough to see and to grab", () => {
    const thumb = scrollThumb(
      { scrollTop: 0, scrollHeight: 30000, clientHeight: 300 },
      300
    );
    expect(thumb.height).toBe(32);
  });
});
