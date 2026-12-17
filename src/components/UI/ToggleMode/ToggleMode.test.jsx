import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import ToggleMode from ".";
import { useTheme } from "../../../hooks/useTheme";

const isLight = () => useTheme.getState().isLight;

beforeEach(() => act(() => useTheme.setState({ isLight: true })));
afterEach(cleanup);

describe("ToggleMode", () => {
  it("is a switch that turns night on and off", () => {
    render(<ToggleMode />);
    const toggle = screen.getByRole("switch", { name: "Night mode" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");

    fireEvent.click(toggle);
    expect(isLight()).toBe(false);
    expect(toggle.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(toggle);
    expect(isLight()).toBe(true);
  });

  it("carries the sun and the moon inside the switch", () => {
    render(<ToggleMode />);
    const toggle = screen.getByRole("switch", { name: "Night mode" });
    expect(toggle.querySelector("[data-icon='sun']")).toBeTruthy();
    expect(toggle.querySelector("[data-icon='moon']")).toBeTruthy();
  });

  // The knob follows the theme, also when the page opens at night.
  it("puts the knob over the other mode's icon", () => {
    act(() => useTheme.setState({ isLight: false }));
    render(<ToggleMode />);
    const knob = screen
      .getByRole("switch", { name: "Night mode" })
      .querySelector("[data-knob]");
    expect(knob.dataset.knob).toBe("right");

    fireEvent.click(screen.getByRole("switch", { name: "Night mode" }));
    expect(knob.dataset.knob).toBe("left");
  });
});
