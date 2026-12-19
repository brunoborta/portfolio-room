import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { gsap } from "gsap";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useIntro } from "../hooks/useIntro";
import { useCameraView } from "../stores/cameraView";
import EggCounter from "./EggCounter";
import { useEggs } from "./eggStore";

const counter = (place = "page") => screen.getByTestId(`egg-counter-${place}`);
const countOf = (place) => counter(place).dataset.count;
const hidden = () => counter().getAttribute("aria-hidden") === "true";
const offScreen = (place) => gsap.getProperty(counter(place), "x") < 0;

// Watches a counter every few milliseconds until it has peeked in and gone
// again, at the animation's real speed: the numbers it showed while on
// screen. Under a busy test run a sped-up peek can come and go between two
// looks.
function watchPeek(place = "page") {
  const seen = [];
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      if (!offScreen(place)) seen.push(countOf(place));
      else if (seen.length) {
        clearInterval(timer);
        resolve(seen);
      }
    }, 10);
    setTimeout(() => {
      clearInterval(timer);
      reject(new Error(`peeked: ${seen.join()}`));
    }, 5000);
  });
}

describe("EggCounter", () => {
  afterEach(() => {
    cleanup();
    gsap.globalTimeline.clear();
  });
  beforeEach(() => {
    useEggs.setState({ found: ["chair", "dark"], queue: [] });
    useIntro.setState({ introCompleted: true });
    useCameraView.setState({ view: "room" });
  });

  it("counts the eggs found, in the room", () => {
    render(<EggCounter />);
    expect(counter().textContent).toBe("Achievements: 2/16");
    expect(hidden()).toBe(false);
  });

  it("hides away from the room", async () => {
    render(<EggCounter />);
    act(() => useCameraView.setState({ view: "desk" }));
    expect(hidden()).toBe(true);
    await waitFor(() => expect(offScreen()).toBe(true));
  });

  it("waits for the entrance", () => {
    useIntro.setState({ introCompleted: false });
    render(<EggCounter />);
    expect(hidden()).toBe(true);
    expect(offScreen()).toBe(true);
  });

  it("in the room, only rolls the number", () => {
    render(<EggCounter />);
    act(() => useEggs.getState().find("record"));
    expect(countOf()).toBe("3");
    expect(offScreen()).toBe(false);
  });

  it("rolls with the achievement on screen, one at a time", () => {
    render(<EggCounter />);
    act(() => {
      useEggs.getState().find("record");
      useEggs.getState().find("bin");
    });
    expect(countOf()).toBe("3");
    act(() => useEggs.getState().shown());
    expect(countOf()).toBe("4");
  });

  it("away from the room, slides in, rolls the number and slides out", async () => {
    useCameraView.setState({ view: "desk" });
    render(<EggCounter />);
    const peek = watchPeek();
    act(() => useEggs.getState().find("record"));

    expect(countOf()).toBe("2");
    expect((await peek).at(-1)).toBe("3");
  }, 8000);

  it("comes back when another egg is found on its way out", async () => {
    useCameraView.setState({ view: "desk" });
    render(<EggCounter />);
    act(() => useEggs.getState().find("record"));
    await waitFor(() => expect(countOf()).toBe("3"), { timeout: 2000 });
    act(() => useEggs.getState().shown());

    // On its way out, another one: it turns back.
    await waitFor(
      () => expect(gsap.getProperty(counter(), "x")).toBeLessThan(-2),
      { timeout: 3000 }
    );
    act(() => useEggs.getState().find("bin"));
    await waitFor(() => expect(countOf()).toBe("4"), { timeout: 2000 });
    expect(offScreen()).toBe(false);
  }, 10000);

  describe("inside BortaOS", () => {
    const renderAll = () =>
      render(
        <>
          <EggCounter />
          <EggCounter place="monitor" />
          <EggCounter place="phone" />
        </>
      );

    it("on the monitor, peeks in there and not on the page", async () => {
      useCameraView.setState({ view: "os" });
      renderAll();
      const peek = watchPeek("monitor");
      act(() => useEggs.getState().find("record"));

      expect((await peek).at(-1)).toBe("3");
      expect(offScreen("page")).toBe(true);
      expect(offScreen("phone")).toBe(true);
      expect(countOf("page")).toBe("3");
    }, 8000);

    it("on the phone, peeks in there", async () => {
      useCameraView.setState({ view: "phoneOs" });
      renderAll();
      const peek = watchPeek("phone");
      act(() => useEggs.getState().find("record"));

      expect((await peek).at(-1)).toBe("3");
      expect(offScreen("monitor")).toBe(true);
    }, 8000);
  });
});
