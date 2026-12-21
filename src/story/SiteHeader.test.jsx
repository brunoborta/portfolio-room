import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import SiteHeader from "./SiteHeader";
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
const header = () => screen.queryByRole("banner");
const view = () => useCameraView.getState().view;
const openApps = () => useOsStore.getState().windows.map((w) => w.entryId);

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("room");
    useIntro.setState({ introCompleted: true });
    useOsStore.setState({ windows: [] });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("SiteHeader", () => {
  it("waits for the intro, which tells the name first", () => {
    pointer(true);
    act(() => useIntro.setState({ introCompleted: false }));
    render(<SiteHeader />);
    expect(header()).toBeNull();
  });

  it("names the site over the room", () => {
    pointer(true);
    render(<SiteHeader />);
    expect(screen.getByRole("heading", { name: "Bruno Borta" })).toBeTruthy();
    expect(header().textContent).toContain("Creative developer");
  });

  // The cursor wraps each pill on its own border, as it does every button:
  // no room asked between them.
  it("lets the cursor wrap the pills on their border", () => {
    pointer(true);
    render(<SiteHeader />);
    const pills = [
      ...screen.getAllByRole("link"),
      screen.getByRole("button", { name: "Contact me" }),
    ];
    pills.forEach((pill) => expect(pill.dataset.cursorGap).toBeUndefined());
  });

  // For whoever would rather not look around.
  it("links straight to GitHub and LinkedIn, in a new tab", () => {
    pointer(true);
    render(<SiteHeader />);
    const github = screen.getByRole("link", { name: "GitHub" });
    expect(github.getAttribute("href")).toBe("https://github.com/brunoborta");
    expect(github.getAttribute("target")).toBe("_blank");
    expect(github.getAttribute("rel")).toContain("noopener");
    expect(
      screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href")
    ).toBe("https://www.linkedin.com/in/brunobortagaray/");
  });

  // Writing goes through contact-me.exe.
  it("has no email link of its own", () => {
    pointer(true);
    render(<SiteHeader />);
    expect(screen.queryByRole("link", { name: "Email" })).toBeNull();
  });

  it("opens contact-me.exe on the computer with a mouse", () => {
    pointer(true);
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Contact me" }));
    expect(view()).toBe("os");
    expect(openApps()).toContain("contact-me");
  });

  it("opens contact-me.exe on the phone on a touch screen", () => {
    pointer(false);
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Contact me" }));
    expect(view()).toBe("phoneOs");
    expect(openApps()).toContain("contact-me");
  });

  it("steps aside while the camera is away from the room", () => {
    pointer(true);
    act(() => useCameraView.getState().setView("desk"));
    render(<SiteHeader />);
    expect(header()).toBeNull();
    expect(screen.queryByRole("heading")).toBeNull();
  });
});
