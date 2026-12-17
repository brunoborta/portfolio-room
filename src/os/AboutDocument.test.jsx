import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import AboutDocument from "./AboutDocument";
import { useCameraView } from "../stores/cameraView";

const at = (view) => {
  act(() => useCameraView.getState().setView(view));
  render(<AboutDocument />);
};

afterEach(cleanup);

describe("AboutDocument", () => {
  it("tells the developer journey, with no way to Two Worlds", () => {
    at("text");
    expect(screen.getByRole("heading").textContent).toMatch(
      /Developer Journey/
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  // Two Worlds belongs to the Cristo: no button back to the journey either.
  it("tells Two Worlds next to the Cristo and zoomed in on it", () => {
    at("twoWorlds");
    expect(screen.getByRole("heading").textContent).toMatch(/Two Worlds/);
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    at("twoWorldsText");
    expect(screen.getByRole("heading").textContent).toMatch(/Two Worlds/);
  });
});
