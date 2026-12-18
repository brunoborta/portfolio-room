import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import Snake from "./Snake";
import { useCameraView } from "../../stores/cameraView";

// jsdom has no matchMedia: a mouse matches "pointer: fine", a touch
// screen doesn't.
const pointer = (fine) =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("pointer: fine") ? fine : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));

beforeEach(() => act(() => useCameraView.getState().setView("os")));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Snake", () => {
  it("is steered with the keyboard when there is a mouse", () => {
    pointer(true);
    render(<Snake focused />);
    expect(screen.queryByRole("button", { name: "Up" })).toBeNull();
    expect(screen.getByText(/press an arrow key/i)).toBeTruthy();
  });

  it("shows arrows for the thumb on a touch screen", () => {
    pointer(false);
    render(<Snake focused />);
    for (const name of ["Up", "Left", "Right", "Down"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    expect(screen.getByText(/tap an arrow/i)).toBeTruthy();
  });

  // On touch screens BortaOS runs full screen out of the phone on the
  // desk (src/os/PhoneOS.jsx), not on the monitor.
  it("plays on the phone's BortaOS", () => {
    vi.useFakeTimers();
    try {
      pointer(false);
      act(() => useCameraView.getState().setView("phoneOs"));
      render(<Snake focused />);
      fireEvent.click(screen.getByRole("button", { name: "Right" }));
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.getByText(/game over/i)).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("has an R key on screen that starts over", () => {
    pointer(false);
    render(<Snake focused />);
    fireEvent.click(screen.getByRole("button", { name: "Up" }));
    const restart = screen.getByRole("button", { name: "Restart" });
    expect(restart.textContent).toBe("R");
    fireEvent.click(restart);
    expect(screen.getByText(/tap an arrow/i)).toBeTruthy();
  });

  it("starts when an arrow is tapped", () => {
    pointer(false);
    render(<Snake focused />);
    fireEvent.click(screen.getByRole("button", { name: "Up" }));
    expect(screen.getByText(/score: 0/i)).toBeTruthy();
  });
});
