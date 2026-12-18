import { describe, expect, it } from "vitest";
import { darkTheme, fonts, lightTheme } from "./themes";

describe("themes", () => {
  it("defines the same tokens for day and night", () => {
    expect(Object.keys(darkTheme.colors).sort()).toEqual(
      Object.keys(lightTheme.colors).sort()
    );
  });

  it("gives every token a value", () => {
    for (const theme of [lightTheme, darkTheme]) {
      for (const [token, value] of Object.entries(theme.colors)) {
        expect(value, token).toMatch(/^(#[0-9A-F]{6}|rgba\()/i);
      }
    }
  });

  // The monitors follow the theme: a light screen by day, a dark one by
  // night, so the cursor reads on them as it does on the room.
  it("colors the monitors' screens for day and night", () => {
    for (const theme of [lightTheme, darkTheme]) {
      for (const token of [
        "screen",
        "screenPattern",
        "screenText",
        "screenTextShadow",
        "screenPaper",
        "screenInk",
        "screenHeading",
      ]) {
        expect(theme.colors[token], token).toBeTruthy();
      }
    }
  });

  it("names the three font roles", () => {
    expect(Object.keys(fonts).sort()).toEqual(["body", "display", "mono"]);
  });
});
