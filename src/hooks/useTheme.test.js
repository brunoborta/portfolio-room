import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTheme } from "./useTheme";
import { darkTheme, lightTheme } from "../themes";

// When the page's colors follow a switch: 0.7 s in, once the sky has mostly
// come in and the room has started to light up.
const COLORS_FOLLOW = 700;

describe("useTheme", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useTheme.setState({ isLight: true, lit: true });
  });
  afterEach(() => vi.useRealTimers());

  it("starts in day mode", () => {
    expect(useTheme.getState().getActualTheme()).toBe(lightTheme);
  });

  it("switches to night and back", () => {
    useTheme.getState().toggleTheme();
    vi.advanceTimersByTime(COLORS_FOLLOW);
    expect(useTheme.getState().getActualTheme()).toBe(darkTheme);
    useTheme.getState().toggleTheme();
    vi.advanceTimersByTime(COLORS_FOLLOW);
    expect(useTheme.getState().getActualTheme()).toBe(lightTheme);
  });

  // The toggle answers at once; the page's colors wait for the sky.
  it("shows the new theme's colors 0.7 s into the switch", () => {
    useTheme.getState().toggleTheme();
    expect(useTheme.getState().isLight).toBe(false);
    vi.advanceTimersByTime(COLORS_FOLLOW - 1);
    expect(useTheme.getState().lit).toBe(true);
    expect(useTheme.getState().getActualTheme()).toBe(lightTheme);
    vi.advanceTimersByTime(1);
    expect(useTheme.getState().lit).toBe(false);
  });

  // Switched and switched back before the colors moved: they never move.
  it("keeps the colors when switched back in time", () => {
    useTheme.getState().toggleTheme();
    vi.advanceTimersByTime(COLORS_FOLLOW / 2);
    useTheme.getState().toggleTheme();
    vi.advanceTimersByTime(COLORS_FOLLOW * 2);
    expect(useTheme.getState().lit).toBe(true);
  });
});
