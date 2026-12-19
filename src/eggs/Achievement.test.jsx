import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCameraView } from "../stores/cameraView";
import Achievement from "./Achievement";
import { chime } from "./chime";
import { useEggs } from "./eggStore";

vi.mock("./chime", () => ({ chime: vi.fn() }));

const ended = (node) =>
  fireEvent(node, new Event("webkitAnimationEnd", { bubbles: true }));

describe("Achievement", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], chapters: [], projects: [] });
    useCameraView.setState({ view: "room" });
    vi.mocked(chime).mockClear();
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

  // Both are mounted, as in the app: one on the page, one inside BortaOS.
  const renderBoth = () =>
    render(
      <>
        <div data-testid="page">
          <Achievement />
        </div>
        <div data-testid="monitor">
          <Achievement place="monitor" />
        </div>
      </>
    );
  const cardIn = (where) =>
    screen.getByTestId(where).querySelector("[role=status]");

  it("rises on the page, away from the monitor", () => {
    renderBoth();
    act(() => useEggs.getState().find("chair"));
    expect(cardIn("page")).not.toBeNull();
    expect(cardIn("monitor")).toBeNull();
  });

  it("rises inside BortaOS when seated at the monitor", () => {
    useCameraView.setState({ view: "os" });
    renderBoth();
    act(() => useEggs.getState().find("chair"));
    expect(cardIn("monitor").textContent).toContain("You Spin Me Round");
    expect(cardIn("page")).toBeNull();
  });

  it("chimes once, from the card that shows", () => {
    useCameraView.setState({ view: "os" });
    renderBoth();
    act(() => useEggs.getState().find("chair"));
    expect(chime).toHaveBeenCalledTimes(1);
  });
});
