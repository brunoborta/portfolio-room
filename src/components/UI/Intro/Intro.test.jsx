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
  return {
    at: (seconds) =>
      act(() => {
        root.time(seconds);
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
      "Hey there! My name is Bruno Borta."
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Welcome to my digital lair."
    );
    expect(screen.getByText(/creative developer/i)).toBeTruthy();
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

  it("clears away once the blur is gone", () => {
    const { container } = render(<Intro />);
    play().finish();
    expect(container.firstChild.style.display).toBe("none");
  });
});
