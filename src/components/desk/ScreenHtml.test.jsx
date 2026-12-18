import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Vector3 } from "three";
import ScreenHtml from "./ScreenHtml";

// drei's Html needs a canvas. Its stand-in keeps the one part that matters
// here: the box around the screen that takes the pointer (or not).
vi.mock("@react-three/drei", () => ({
  Html: ({ children, pointerEvents = "auto" }) => (
    <div data-testid="html-box" style={{ pointerEvents }}>
      {children}
    </div>
  ),
}));

const plane = {
  center: new Vector3(),
  normal: new Vector3(0, 0, 1),
  width: 2,
  height: 1,
  yaw: 0,
};

const renderScreen = (active) =>
  render(
    <ScreenHtml
      plane={plane}
      widthPx={400}
      active={active}
      onActivate={() => {}}
      label="Use screen"
    >
      <button type="button">inside</button>
    </ScreenHtml>
  );

describe("ScreenHtml", () => {
  afterEach(cleanup);

  it("makes the content inert while the screen is not active", () => {
    renderScreen(false);
    const content = screen.getByText("inside").parentElement;
    expect(content.hasAttribute("inert")).toBe(true);
  });

  it("lets the content be used once the screen is active", () => {
    renderScreen(true);
    const content = screen.getByText("inside").parentElement;
    expect(content.hasAttribute("inert")).toBe(false);
  });

  // The right monitor can't be clicked from the room: no glass to click.
  it("has nothing to click when it can't be activated", () => {
    render(
      <ScreenHtml plane={plane} widthPx={400} active={false} label="Use screen">
        <p>inside</p>
      </ScreenHtml>
    );
    expect(screen.queryByRole("button", { name: "Use screen" })).toBeNull();
  });

  // From the room the pointer must reach the monitor in the 3D scene, which
  // rings it with its chapter and takes the click.
  it("lets the pointer through to the room when it can't be activated", () => {
    render(
      <ScreenHtml plane={plane} widthPx={400} active={false} label="Use screen">
        <p>inside</p>
      </ScreenHtml>
    );
    const box = screen.getByTestId("html-box");
    expect(getComputedStyle(box).pointerEvents).toBe("none");
  });

  it("keeps the pointer while it can be activated", () => {
    renderScreen(false);
    const box = screen.getByTestId("html-box");
    expect(getComputedStyle(box).pointerEvents).toBe("auto");
  });
});
