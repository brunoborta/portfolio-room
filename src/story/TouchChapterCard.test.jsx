import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import TouchChapterCard from "./TouchChapterCard";
import { useCameraView } from "../stores/cameraView";

// jsdom has no matchMedia: a mouse matches "pointer: fine", a touch
// screen doesn't.
const pointer = (fine) =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("pointer: fine") ? fine : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
const goTo = (view) => act(() => useCameraView.getState().setView(view));
const card = () => screen.queryByRole("dialog");
// jsdom has no AnimationEvent, so React listens for the prefixed name there.
const slideOut = () =>
  fireEvent(card(), new Event("webkitAnimationEnd", { bubbles: true }));

beforeEach(() => goTo("room"));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TouchChapterCard", () => {
  it("is not there with a mouse: the monitors tell chapters 2 and 3", () => {
    pointer(true);
    goTo("phone");
    render(<TouchChapterCard />);
    expect(card()).toBeNull();
  });

  it("is not there in the room", () => {
    pointer(false);
    render(<TouchChapterCard />);
    expect(card()).toBeNull();
  });

  it("tells the developer journey at the phone, and asks for a tap on it", () => {
    pointer(false);
    goTo("phone");
    render(<TouchChapterCard />);
    expect(
      screen.getByRole("heading", { name: "The Developer Journey" })
    ).toBeTruthy();
    expect(card().textContent).toMatch(/^3/);
    expect(screen.getByText("Tap my phone to look around.").tagName).toBe(
      "STRONG"
    );
  });

  it("tells Two Worlds at the Cristo", () => {
    pointer(false);
    goTo("cristo");
    render(<TouchChapterCard />);
    expect(
      screen.getByRole("heading", { name: "Two Worlds (Not the Tarzan Song)" })
    ).toBeTruthy();
    expect(card().textContent).toMatch(/^2/);
  });

  it("closes, and opens again the next time the chapter is reached", () => {
    pointer(false);
    goTo("phone");
    render(<TouchChapterCard />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    slideOut();
    expect(card()).toBeNull();
    goTo("room");
    goTo("phone");
    expect(card()).toBeTruthy();
  });

  it("leaves when the phone's apps open", () => {
    pointer(false);
    goTo("phone");
    render(<TouchChapterCard />);
    goTo("phoneOs");
    slideOut();
    expect(card()).toBeNull();
  });
});
