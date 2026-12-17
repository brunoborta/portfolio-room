import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import Navigation from ".";
import { useCameraView } from "../../../stores/cameraView";

const view = () => useCameraView.getState().view;

beforeEach(() => act(() => useCameraView.getState().setView("room")));
afterEach(cleanup);

describe("Navigation", () => {
  it("has a dot for every place", () => {
    render(<Navigation />);
    for (const label of ["Room", "Desk", "BortaOS", "About me", "Two Worlds"]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
  });

  it("takes the camera to the clicked place", () => {
    render(<Navigation />);
    fireEvent.click(screen.getByRole("button", { name: "BortaOS" }));
    expect(view()).toBe("os");
    fireEvent.click(screen.getByRole("button", { name: "Room" }));
    expect(view()).toBe("room");
  });

  it("marks the current place", () => {
    render(<Navigation />);
    act(() => useCameraView.getState().setView("twoWorlds"));
    const current = screen.getByRole("button", { name: "Two Worlds" });
    expect(current.getAttribute("aria-current")).toBe("true");
    const other = screen.getByRole("button", { name: "Room" });
    expect(other.getAttribute("aria-current")).toBeNull();
  });

  it("keeps Two Worlds marked while zoomed on its monitor", () => {
    render(<Navigation />);
    act(() => useCameraView.getState().setView("twoWorldsText"));
    const current = screen.getByRole("button", { name: "Two Worlds" });
    expect(current.getAttribute("aria-current")).toBe("true");
  });
});
