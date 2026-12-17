import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { Object3D } from "three";
import Cursor from "./Cursor";
import { useCursorTarget } from "./cursorTarget";

// jsdom has no matchMedia: a mouse matches "pointer: fine", a touch
// screen doesn't.
const pointer = (fine) =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("pointer: fine") ? fine : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));

beforeEach(() => useCursorTarget.setState({ target: null }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Cursor", () => {
  it("is not there on touch screens", () => {
    pointer(false);
    const { container } = render(<Cursor />);
    expect(container.querySelector("[data-cursor]")).toBeNull();
  });

  it("is a ball with a mouse", () => {
    pointer(true);
    const { container } = render(<Cursor />);
    expect(container.querySelector("[data-cursor]")).toBeTruthy();
  });

  it("shows the chapter of the object it rings", () => {
    pointer(true);
    const { container } = render(<Cursor />);
    act(() =>
      useCursorTarget.setState({
        target: { object: new Object3D(), chapter: 3 },
      })
    );
    const cursor = container.querySelector("[data-cursor]");
    expect(cursor.dataset.cursor).toBe("ring");
    expect(cursor.textContent).toBe("3");
  });

  it("rings the extras with no number", () => {
    pointer(true);
    const { container } = render(<Cursor />);
    act(() =>
      useCursorTarget.setState({
        target: { object: new Object3D(), chapter: null },
      })
    );
    const cursor = container.querySelector("[data-cursor]");
    expect(cursor.dataset.cursor).toBe("ring");
    expect(cursor.textContent).toBe("");
  });
});
