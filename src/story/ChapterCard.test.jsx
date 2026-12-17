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

const open = () => useChapter.getState().open;

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("room");
    useChapter.getState().close();
  });
});
afterEach(cleanup);

describe("ChapterCard", () => {
  it("shows nothing until a chapter is opened", () => {
    render(<ChapterCard />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("tells chapter 1, the work vault, when the chair is clicked", () => {
    render(<ChapterCard />);
    act(() => useChapter.getState().openChapter(1));
    const card = screen.getByRole("dialog", { name: "My Work Vault" });
    expect(card.textContent).toMatch(/Pull up a chair/);
  });

  it("closes from its button", () => {
    render(<ChapterCard />);
    act(() => useChapter.getState().openChapter(1));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(open()).toBeNull();
  });

  it("closes with Escape", () => {
    render(<ChapterCard />);
    act(() => useChapter.getState().openChapter(1));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(open()).toBeNull();
  });

  // Going to another place leaves the chapter behind.
  it("closes when the camera goes somewhere else", () => {
    render(<ChapterCard />);
    act(() => useChapter.getState().openChapter(1));
    act(() => useCameraView.getState().setView("desk"));
    expect(open()).toBeNull();
  });
});
