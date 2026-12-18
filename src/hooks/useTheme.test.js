import { beforeEach, describe, expect, it } from "vitest";
import { useTheme } from "./useTheme";
import { darkTheme, lightTheme } from "../themes";

describe("useTheme", () => {
  beforeEach(() => useTheme.setState({ isLight: true }));

  it("starts in day mode", () => {
    expect(useTheme.getState().getActualTheme()).toBe(lightTheme);
  });

  it("switches to night and back", () => {
    useTheme.getState().toggleTheme();
    expect(useTheme.getState().getActualTheme()).toBe(darkTheme);
    useTheme.getState().toggleTheme();
    expect(useTheme.getState().getActualTheme()).toBe(lightTheme);
  });
});
