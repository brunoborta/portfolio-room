import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SCREENSAVER_DELAY_MS, parentOf, useCameraView } from "./cameraView";

const state = () => useCameraView.getState();

describe("parentOf", () => {
  it("goes from a monitor up to the desk", () => {
    expect(parentOf("os")).toBe("desk");
    expect(parentOf("text")).toBe("desk");
  });

  // Two Worlds starts at the Cristo, in the room; its zoom on the monitor
  // comes back to the Cristo.
  it("goes from the Cristo back to the room, and from its zoom to the Cristo", () => {
    expect(parentOf("twoWorlds")).toBe("room");
    expect(parentOf("twoWorldsText")).toBe("twoWorlds");
  });

  // On touch screens chapter 3 is the phone on the desk; its apps open
  // from it and close back to it.
  it("goes from the phone's apps to the phone, and from the phone to the room", () => {
    expect(parentOf("phoneOs")).toBe("phone");
    expect(parentOf("phone")).toBe("room");
  });

  // Chapter 2 on touch screens: the Cristo alone, from the room.
  it("goes from the Cristo alone back to the room", () => {
    expect(parentOf("cristo")).toBe("room");
  });

  it("goes from the desk up to the room, and stays there", () => {
    expect(parentOf("desk")).toBe("room");
    expect(parentOf("room")).toBe("room");
  });
});

describe("useCameraView", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useCameraView.getState().setView("room");
    useCameraView.setState({ screensaver: true });
  });

  afterEach(() => vi.useRealTimers());

  it("starts in the room with the screensaver on", () => {
    expect(state().view).toBe("room");
    expect(state().screensaver).toBe(true);
  });

  it("wakes the screens when the camera reaches the desk", () => {
    state().setView("desk");
    expect(state().screensaver).toBe(false);
  });

  it("brings the screensaver back 30 s after returning to the room", () => {
    expect(SCREENSAVER_DELAY_MS).toBe(30000);
    state().setView("desk");
    state().setView("room");
    vi.advanceTimersByTime(29999);
    expect(state().screensaver).toBe(false);
    vi.advanceTimersByTime(1);
    expect(state().screensaver).toBe(true);
  });

  it("cancels the screensaver timer when the visitor comes back in time", () => {
    state().setView("desk");
    state().setView("room");
    vi.advanceTimersByTime(10000);
    state().setView("desk");
    vi.advanceTimersByTime(30000);
    expect(state().screensaver).toBe(false);
  });

  it("goes back one level at a time", () => {
    state().setView("os");
    state().back();
    expect(state().view).toBe("desk");
    state().back();
    expect(state().view).toBe("room");
  });
});
