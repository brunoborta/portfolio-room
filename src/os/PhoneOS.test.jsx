import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import PhoneOS, { PhoneHomePreview } from "./PhoneOS";
import { useOsStore } from "./osStore";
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
const os = () => screen.queryByRole("region", { name: "BortaOS" });
const button = (name) => screen.getByRole("button", { name });

beforeEach(() => {
  act(() => {
    useCameraView.getState().setView("phoneOs");
    useOsStore.setState({ windows: [], showHidden: false, menu: null });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PhoneOS", () => {
  it("is not there with a mouse: the monitor runs BortaOS", () => {
    pointer(true);
    render(<PhoneOS />);
    expect(os()).toBeNull();
  });

  it("is there only on the phone", () => {
    pointer(false);
    act(() => useCameraView.getState().setView("desk"));
    render(<PhoneOS />);
    expect(os()).toBeNull();
  });

  it("starts on a home screen with the desktop's files", () => {
    pointer(false);
    render(<PhoneOS />);
    expect(os()).toBeTruthy();
    expect(button("contact-me.exe")).toBeTruthy();
    expect(button("Documents")).toBeTruthy();
  });

  it("opens a file full screen with one tap, and goes back home", () => {
    pointer(false);
    render(<PhoneOS />);
    fireEvent.click(button("about-me.txt"));
    expect(screen.getByRole("heading", { name: "about-me.txt" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "contact-me.exe" })).toBeNull();
    fireEvent.click(button("Back"));
    expect(button("contact-me.exe")).toBeTruthy();
  });

  it("shows what is open on the computer, as chapter 4 opens contact-me", () => {
    pointer(false);
    act(() => useOsStore.getState().open("contact-me"));
    render(<PhoneOS />);
    expect(
      screen.getByRole("heading", { name: "contact-me.exe" })
    ).toBeTruthy();
  });

  it("leaves for the phone from the home screen", () => {
    pointer(false);
    render(<PhoneOS />);
    fireEvent.click(button("Close BortaOS"));
    expect(useCameraView.getState().view).toBe("phone");
  });

  it("gives folders a menu with the hidden files switch", () => {
    pointer(false);
    render(<PhoneOS />);
    fireEvent.click(button("Documents"));
    fireEvent.click(button("Menu"));
    const toggle = screen.getByRole("menuitemcheckbox");
    expect(toggle.textContent.trim()).toBe("Show hidden files");
    expect(toggle.querySelector("svg").dataset.checked).toBe("false");
    fireEvent.click(toggle);
    expect(useOsStore.getState().showHidden).toBe(true);
  });
});

// The 3D phone on the desk shows BortaOS's home screen, so it invites a
// tap and the camera flies into the same screen PhoneOS opens.
describe("PhoneHomePreview", () => {
  it("shows the home screen, whatever is open, and takes no taps", () => {
    act(() => useOsStore.getState().open("contact-me"));
    const { container } = render(<PhoneHomePreview />);
    expect(container.textContent).toContain("BortaOS 3.11");
    expect(container.textContent).toContain("about-me.txt");
    expect(container.firstChild.hasAttribute("inert")).toBe(true);
  });
});

// As on a phone: holding a finger on an app opens its menu.
describe("PhoneOS: holding an app", () => {
  const hold = (name) => {
    fireEvent.pointerDown(button(name), {
      pointerType: "touch",
      button: 0,
      clientX: 50,
      clientY: 50,
    });
    act(() => vi.advanceTimersByTime(600));
    fireEvent.pointerUp(window, { pointerType: "touch" });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    act(() => useOsStore.setState({ trashed: [] }));
  });
  afterEach(() => vi.useRealTimers());

  it("opens its menu, and Delete puts it in the trash", () => {
    pointer(false);
    render(<PhoneOS />);
    hold(/todo\.txt/);
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(useOsStore.getState().trashed).toEqual(["todo"]);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes the menu at a touch elsewhere", () => {
    pointer(false);
    render(<PhoneOS />);
    hold(/todo\.txt/);
    fireEvent.pointerDown(button(/snake\.exe/), { pointerType: "touch" });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
