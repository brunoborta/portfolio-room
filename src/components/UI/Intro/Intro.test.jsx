import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { gsap } from "gsap";
import Intro from ".";
import { useIntro } from "../../../hooks/useIntro";

// Drives the entrance by hand: jsdom has no frames to play it. A timeline
// is thenable, so the act callbacks must not return one.
const play = () => {
  act(() => useIntro.setState({ loadingCompleted: true }));
  const root = gsap.exportRoot();
  const start = root.time();
  return {
    at: (seconds) =>
      act(() => {
        root.time(start + seconds);
      }),
    finish: () =>
      act(() => {
        root.progress(1);
      }),
  };
};

beforeEach(() =>
  act(() =>
    useIntro.setState({ loadingCompleted: false, introCompleted: false })
  )
);
afterEach(cleanup);

describe("Intro", () => {
  it("says who and where over the blurred room", () => {
    render(<Intro />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Hey there! My name is Bruno Borta"
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Welcome to my digital lair."
    );
    expect(screen.getByText(/excuse the mess/i)).toBeTruthy();
  });

  it("waits for the loading before it plays", () => {
    const { container } = render(<Intro />);
    act(() => {
      gsap.exportRoot().progress(1);
    });
    expect(useIntro.getState().introCompleted).toBe(false);
    expect(container.firstChild.style.display).not.toBe("none");
  });

  it("lets the room in only after both lines have gone", () => {
    render(<Intro />);
    const entrance = play();
    entrance.at(2);
    expect(useIntro.getState().introCompleted).toBe(false);
    entrance.finish();
    expect(useIntro.getState().introCompleted).toBe(true);
  });

  it("holds both lines together, then lets them go one by one", () => {
    render(<Intro />);
    const name = screen.getByRole("heading", { level: 1 });
    const welcome = screen.getByRole("heading", { level: 2 });
    const note = screen.getByText(/excuse the mess/i);
    const opacity = (el) => Number(getComputedStyle(el).opacity);
    const entrance = play();

    entrance.at(3.5);
    expect(opacity(name)).toBe(1);
    expect(opacity(welcome.parentElement)).toBe(1);

    entrance.at(5.2);
    expect(opacity(name)).toBe(0);
    expect(opacity(welcome)).toBeGreaterThan(0);

    entrance.at(5.7);
    expect(opacity(welcome)).toBe(0);
    expect(opacity(note)).toBeGreaterThan(0);
    expect(useIntro.getState().introCompleted).toBe(false);
  });

  it("clears away once the blur is gone", () => {
    const { container } = render(<Intro />);
    play().finish();
    expect(container.firstChild.style.display).toBe("none");
  });
});
