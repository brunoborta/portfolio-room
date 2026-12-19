import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useIntro } from "../hooks/useIntro";
import { useCameraView } from "../stores/cameraView";
import EggCounter from "./EggCounter";
import { useEggs } from "./eggStore";

describe("EggCounter", () => {
  afterEach(cleanup);
  beforeEach(() => {
    useEggs.setState({ found: ["chair", "dark"], queue: [] });
    useIntro.setState({ introCompleted: true });
    useCameraView.setState({ view: "room" });
  });

  it("counts the eggs found, in the room", () => {
    render(<EggCounter />);
    expect(screen.getByText("Achievements: 2/14")).toBeTruthy();
  });

  it("hides away from the room", () => {
    render(<EggCounter />);
    act(() => useCameraView.setState({ view: "desk" }));
    expect(screen.queryByText(/Achievements/)).toBeNull();
  });

  it("waits for the entrance", () => {
    useIntro.setState({ introCompleted: false });
    render(<EggCounter />);
    expect(screen.queryByText(/Achievements/)).toBeNull();
  });
});
