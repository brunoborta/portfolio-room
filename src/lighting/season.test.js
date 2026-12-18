import { describe, expect, it } from "vitest";
import { isChristmas, lightmapUrl, pickSeason } from "./season";

// Local time, as the visitor sees it. Months are 0-based.
const at = (month, day, hour = 0, minute = 0) =>
  new Date(2026, month, day, hour, minute);

describe("isChristmas", () => {
  it("runs from 1 December to 15 January", () => {
    expect(isChristmas(at(10, 30, 23, 59))).toBe(false);
    expect(isChristmas(at(11, 1))).toBe(true);
    expect(isChristmas(at(11, 25))).toBe(true);
    expect(isChristmas(at(11, 31, 23, 59))).toBe(true);
    expect(isChristmas(at(0, 1))).toBe(true);
    expect(isChristmas(at(0, 15, 23, 59))).toBe(true);
    expect(isChristmas(at(0, 16))).toBe(false);
    expect(isChristmas(at(6, 10))).toBe(false);
  });
});

describe("pickSeason", () => {
  it("lets ?season= override the date", () => {
    expect(pickSeason(at(6, 10), "?season=christmas")).toBe("christmas");
    expect(pickSeason(at(11, 25), "?season=normal")).toBe("normal");
  });

  it("falls back to the date for an unknown season", () => {
    expect(pickSeason(at(11, 25), "?season=banana")).toBe("christmas");
    expect(pickSeason(at(6, 10), "")).toBe("normal");
  });
});

describe("lightmapUrl", () => {
  it("reads the Christmas set from its own folder", () => {
    expect(lightmapUrl("Room", "night", "christmas")).toBe(
      "/lightmaps/christmas/Room-night.webp"
    );
    expect(lightmapUrl("Room", "day", "normal")).toBe(
      "/lightmaps/Room-day.webp"
    );
  });
});
