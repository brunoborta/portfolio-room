import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Achievement from "./Achievement";
import { useEggs } from "./eggStore";

const ended = (node) =>
  fireEvent(node, new Event("webkitAnimationEnd", { bubbles: true }));

describe("Achievement", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], chapters: [], projects: [] });
  });

  it("shows nothing until an egg is found", () => {
    const { container } = render(<Achievement />);
    expect(container.textContent).toBe("");
  });

  it("unlocks with the egg's song, then the next one", () => {
    render(<Achievement />);
    act(() => {
      useEggs.getState().find("chair");
      useEggs.getState().find("dark");
    });
    const card = screen.getByRole("status");
    expect(card.textContent).toContain("Achievement Unlocked!");
    expect(card.textContent).toContain("You Spin Me Round");
    act(() => ended(card));
    expect(screen.getByRole("status").textContent).toContain("Paint It Black");
  });
});
