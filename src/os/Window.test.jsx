import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import Window from "./Window";
import { useOsStore } from "./osStore";

// jsdom has no PointerEvent; a MouseEvent carries what the drag reads.
globalThis.PointerEvent ??= class PointerEvent extends MouseEvent {};

const state = () => useOsStore.getState();

function renderOpenWindow() {
  state().open("todo");
  const desktopRef = createRef();
  const win = () => state().windows[0];
  const view = render(
    // Like the monitor's frame, this stops pointer events from bubbling.
    <div ref={desktopRef} onPointerUp={(e) => e.stopPropagation()}>
      <Window win={win()} title="todo.txt" focused desktopRef={desktopRef} />
    </div>
  );
  const rerender = () =>
    view.rerender(
      <div ref={desktopRef} onPointerUp={(e) => e.stopPropagation()}>
        <Window win={win()} title="todo.txt" focused desktopRef={desktopRef} />
      </div>
    );
  return { ...view, win, rerender };
}

beforeEach(() => useOsStore.setState(useOsStore.getInitialState(), true));
afterEach(async () => {
  // End any drag a test left open, and let the post-drag click guard expire.
  fireEvent.pointerUp(window);
  await new Promise((resolve) => setTimeout(resolve, 0));
  cleanup();
});

describe("Window", () => {
  it("follows the pointer while its title bar is dragged", () => {
    const { getByText, win } = renderOpenWindow();
    const start = { ...win() };
    fireEvent.pointerDown(getByText("todo.txt"), { clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 60, clientY: 40 });
    expect(win().x).toBe(start.x + 50);
    expect(win().y).toBe(start.y + 30);
  });

  it("stops dragging on release even when the release does not bubble", () => {
    const { getByText, getByRole, win } = renderOpenWindow();
    fireEvent.pointerDown(getByText("todo.txt"), { clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 60, clientY: 40 });
    fireEvent.pointerUp(getByRole("dialog"), { clientX: 60, clientY: 40 });
    const released = { ...win() };
    fireEvent.pointerMove(window, { clientX: 200, clientY: 200 });
    expect(win().x).toBe(released.x);
    expect(win().y).toBe(released.y);
  });

  it("closes from its close button", () => {
    const { getByLabelText } = renderOpenWindow();
    fireEvent.click(getByLabelText("Close todo.txt"));
    expect(state().windows).toEqual([]);
  });
});
