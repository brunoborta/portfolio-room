import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import ChapterCard from "./ChapterCard";
import { useChapter } from "./chapters";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";

const card = () => screen.queryByRole("dialog");
const tab = () => screen.queryByRole("button", { name: "My Work Vault" });
const start = () => act(() => useIntro.setState({ introCompleted: true }));

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("room");
    useIntro.setState({ introCompleted: false });
    useChapter.setState({ open: null, seen: false });
  });
});
afterEach(cleanup);

describe("ChapterCard", () => {
  it("waits for the intro", () => {
    render(<ChapterCard />);
    expect(card()).toBeNull();
    expect(tab()).toBeNull();
  });

  it("opens the first chapter once the room is shown", () => {
    render(<ChapterCard />);
    start();
    expect(card().textContent).toMatch(/My Work Vault/);
  });

  it("tucks into a side tab when closed, and opens again from it", () => {
    render(<ChapterCard />);
    start();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(card()).toBeNull();
    fireEvent.click(tab());
    expect(card()).toBeTruthy();
  });

  it("tucks away with Escape", () => {
    render(<ChapterCard />);
    start();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(card()).toBeNull();
    expect(tab()).toBeTruthy();
  });

  it("tucks away when the camera goes somewhere else", () => {
    render(<ChapterCard />);
    start();
    act(() => useCameraView.getState().setView("desk"));
    expect(card()).toBeNull();
    expect(tab()).toBeTruthy();
  });
});
