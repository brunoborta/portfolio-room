import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import ChapterBar from "./ChapterBar";
import { useVaultCard } from "./vaultCard";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";
import { useOsStore } from "../os/osStore";

// jsdom has no matchMedia: a mouse matches "pointer: fine", a touch
// screen doesn't.
const pointer = (fine) =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("pointer: fine") ? fine : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
const chapter = (n) => screen.getByRole("button", { name: `Chapter ${n}` });
const view = () => useCameraView.getState().view;

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("room");
    useIntro.setState({ introCompleted: true });
    useVaultCard.setState({ open: false, seen: true });
    useOsStore.setState({ windows: [] });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ChapterBar", () => {
  it("is not there with a mouse: the cursor shows the numbers", () => {
    pointer(true);
    render(<ChapterBar />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("waits for the intro", () => {
    pointer(false);
    act(() => useIntro.setState({ introCompleted: false }));
    render(<ChapterBar />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("opens the vault in the room with 1", () => {
    pointer(false);
    act(() => useCameraView.getState().setView("desk"));
    render(<ChapterBar />);
    fireEvent.click(chapter(1));
    expect(view()).toBe("room");
    expect(useVaultCard.getState().open).toBe(true);
  });

  it("goes to the Cristo with 2 and to the phone with 3", () => {
    pointer(false);
    render(<ChapterBar />);
    fireEvent.click(chapter(2));
    expect(view()).toBe("cristo");
    fireEvent.click(chapter(3));
    expect(view()).toBe("phone");
  });

  it("opens contact-me.exe on the phone with 4", () => {
    pointer(false);
    render(<ChapterBar />);
    fireEvent.click(chapter(4));
    expect(view()).toBe("phoneOs");
    expect(useOsStore.getState().windows.map((w) => w.entryId)).toContain(
      "contact-me"
    );
  });

  it("marks the chapter on screen", () => {
    pointer(false);
    render(<ChapterBar />);
    fireEvent.click(chapter(2));
    expect(chapter(2).getAttribute("aria-current")).toBe("step");
    expect(chapter(3).getAttribute("aria-current")).toBeNull();
    fireEvent.click(chapter(3));
    expect(chapter(3).getAttribute("aria-current")).toBe("step");
  });
});
