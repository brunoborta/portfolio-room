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

  it("unlocks with the egg's song", () => {
    render(<Achievement />);
    act(() => useEggs.getState().find("chair"));
    const card = screen.getByRole("status");
    expect(card.textContent).toContain("Achievement Unlocked!");
    expect(card.textContent).toContain("You Spin Me Round");
  });

  // Like Steam's: found together, they all show at once, the newest on top.
  it("stacks the ones found together, the newest on top", () => {
    render(<Achievement />);
    act(() => {
      useEggs.getState().find("chair");
      useEggs.getState().find("dark");
    });
    const cards = screen.getAllByRole("status");
    expect(cards.map((card) => card.textContent)).toEqual([
      expect.stringContaining("Black or White"),
      expect.stringContaining("You Spin Me Round"),
    ]);
  });

  // The oldest leaves first; the one above takes its place.
  it("takes away only the one whose time is up", () => {
    render(<Achievement />);
    act(() => {
      useEggs.getState().find("chair");
      useEggs.getState().find("dark");
    });
    const [, chair] = screen.getAllByRole("status");
    act(() => ended(chair));
    const cards = screen.getAllByRole("status");
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain("Black or White");
  });

  // Its card's own rise and sink, inside it, isn't the end of its time.
  it("stays while only its card has finished moving", () => {
    render(<Achievement />);
    act(() => useEggs.getState().find("chair"));
    const card = screen.getByRole("status");
    act(() => ended(card.firstChild));
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("chimes for each one, as it shows", () => {
    render(<Achievement />);
    act(() => {
      useEggs.getState().find("chair");
      useEggs.getState().find("dark");
    });
    expect(chime).toHaveBeenCalledTimes(2);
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
