import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchSilence } from "./watchSilence";

describe("watchSilence", () => {
  let onSilence;
  let onWake;
  let stop;
  const watch = () => {
    stop = watchSilence({ after: 120_000, onSilence, onWake });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    onSilence = vi.fn();
    onWake = vi.fn();
  });
  afterEach(() => {
    stop?.();
    vi.useRealTimers();
    Object.defineProperty(document, "hidden", {
      value: false,
      configurable: true,
    });
  });

  it("calls the silence after two minutes without a move", () => {
    watch();
    vi.advanceTimersByTime(119_000);
    expect(onSilence).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2_000);
    expect(onSilence).toHaveBeenCalledTimes(1);
  });

  it.each([
    "pointermove",
    "pointerdown",
    "keydown",
    "wheel",
    "touchstart",
    "scroll",
  ])("starts over on a %s", (type) => {
    watch();
    vi.advanceTimersByTime(100_000);
    window.dispatchEvent(new Event(type));
    vi.advanceTimersByTime(100_000);
    expect(onSilence).not.toHaveBeenCalled();
    vi.advanceTimersByTime(21_000);
    expect(onSilence).toHaveBeenCalledTimes(1);
  });

  it("doesn't count while the tab is hidden, and starts over when it's back", () => {
    watch();
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(300_000);
    expect(onSilence).not.toHaveBeenCalled();
    Object.defineProperty(document, "hidden", {
      value: false,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(119_000);
    expect(onSilence).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2_000);
    expect(onSilence).toHaveBeenCalledTimes(1);
  });

  it("wakes on the first move after, once, then stops listening", () => {
    watch();
    vi.advanceTimersByTime(121_000);
    window.dispatchEvent(new Event("pointermove"));
    window.dispatchEvent(new Event("pointermove"));
    expect(onWake).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(600_000);
    expect(onSilence).toHaveBeenCalledTimes(1);
  });

  it("does nothing once stopped", () => {
    watch();
    stop();
    vi.advanceTimersByTime(600_000);
    window.dispatchEvent(new Event("pointermove"));
    expect(onSilence).not.toHaveBeenCalled();
    expect(onWake).not.toHaveBeenCalled();
  });
});
