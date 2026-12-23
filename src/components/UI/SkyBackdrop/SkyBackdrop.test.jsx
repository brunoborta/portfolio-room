import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useTheme } from "../../../hooks/useTheme";
import SkyBackdrop from ".";

// The sky on top is the one the visitor sees; the other waits under it.
const top = (container) => container.querySelector("[data-sky]:last-child");

describe("SkyBackdrop", () => {
  afterEach(cleanup);
  beforeEach(() => useTheme.setState({ isLight: true, asleep: null }));

  it("shows the day sky by day", () => {
    const { container } = render(<SkyBackdrop />);
    expect(top(container).dataset.sky).toBe("day");
  });

  it("shows the night sky at night", () => {
    useTheme.setState({ isLight: false });
    const { container } = render(<SkyBackdrop />);
    expect(top(container).dataset.sky).toBe("night");
  });

  // The page opens on its sky: nothing to reveal yet.
  it("doesn't reveal the sky the page opens with", () => {
    const { container } = render(<SkyBackdrop />);
    expect(top(container).dataset.reveal).toBeUndefined();
  });

  it("reveals the new sky over the old one on each switch", () => {
    const { container } = render(<SkyBackdrop />);
    act(() => useTheme.getState().toggleTheme());
    expect(top(container).dataset.sky).toBe("night");
    expect(top(container).dataset.reveal).toBe("circle");

    // Back to the sky it opened with: that one is revealed too.
    act(() => useTheme.getState().toggleTheme());
    expect(top(container).dataset.sky).toBe("day");
    expect(top(container).dataset.reveal).toBe("circle");
  });

  it("is only scenery", () => {
    const { container } = render(<SkyBackdrop />);
    expect(container.firstChild.getAttribute("aria-hidden")).toBe("true");
  });
});
