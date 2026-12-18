import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import ChapterCard from "./ChapterCard";
import { useVaultCard } from "./vaultCard";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";

const card = () => screen.queryByRole("dialog");
const tab = () => screen.queryByRole("button", { name: "My Work Vault" });
const start = () => act(() => useIntro.setState({ introCompleted: true }));
// The card slides out before the tab takes its place. jsdom has no
// AnimationEvent, so React listens for the prefixed name there.
const slideOut = () =>
  fireEvent(card(), new Event("webkitAnimationEnd", { bubbles: true }));

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("room");
    useIntro.setState({ introCompleted: false });
    useVaultCard.setState({ open: false, seen: false });
  });
});
afterEach(cleanup);

describe("ChapterCard", () => {
  it("waits for the intro", () => {
    render(<ChapterCard />);
    expect(card()).toBeNull();
    expect(tab()).toBeNull();
  });

  it("sends to the computer with a mouse", () => {
    render(<ChapterCard />);
    start();
    expect(card().textContent).toMatch(/check the computer!/);
  });

  // On touch screens BortaOS opens out of the phone on the desk.
  it("sends to the phone on a touch screen", () => {
    vi.stubGlobal("matchMedia", (query) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    try {
      render(<ChapterCard />);
      start();
      expect(card().textContent).toMatch(/check the phone!/);
    } finally {
      vi.unstubAllGlobals();
    }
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
    expect(tab()).toBeNull();
    slideOut();
    expect(card()).toBeNull();
    fireEvent.click(tab());
    expect(card()).toBeTruthy();
  });

  it("tucks away with Escape", () => {
    render(<ChapterCard />);
    start();
    fireEvent.keyDown(window, { key: "Escape" });
    slideOut();
    expect(card()).toBeNull();
    expect(tab()).toBeTruthy();
  });

  it("tucks away when the camera goes somewhere else", () => {
    render(<ChapterCard />);
    start();
    act(() => useCameraView.getState().setView("desk"));
    slideOut();
    expect(card()).toBeNull();
    expect(tab()).toBeTruthy();
  });

  it("takes the camera back to the room from the tab", () => {
    render(<ChapterCard />);
    start();
    act(() => useCameraView.getState().setView("desk"));
    slideOut();
    fireEvent.click(tab());
    expect(useCameraView.getState().view).toBe("room");
    expect(card()).toBeTruthy();
  });

  it("comes back in if opened again while sliding out", () => {
    render(<ChapterCard />);
    start();
    fireEvent.keyDown(window, { key: "Escape" });
    act(() => useVaultCard.getState().show());
    slideOut();
    expect(card()).toBeTruthy();
    expect(tab()).toBeNull();
  });
});
