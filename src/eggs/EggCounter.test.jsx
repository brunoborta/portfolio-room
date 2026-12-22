import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { gsap } from "gsap";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useIntro } from "../hooks/useIntro";
import { useOsStore } from "../os/osStore";
import { useCameraView } from "../stores/cameraView";
import EggCounter from "./EggCounter";
import { useEggs } from "./eggStore";

const counter = (place = "page") => screen.getByTestId(`egg-counter-${place}`);
const countOf = (place) => counter(place).dataset.count;
const hidden = (place) => counter(place).getAttribute("aria-hidden") === "true";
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
    useOsStore.setState({ windows: [] });
  });

  it("counts the eggs found, in the room", () => {
    render(<EggCounter />);
    expect(counter().textContent).toBe("Achievements: 2/22");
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

    // Seated at the monitor it stays in BortaOS's corner, as in the room.
    it("on the monitor, stays in view and only rolls", async () => {
      useCameraView.setState({ view: "os" });
      renderAll();
      await waitFor(() => expect(offScreen("monitor")).toBe(false));
      expect(hidden("monitor")).toBe(false);
      act(() => useEggs.getState().find("record"));
      await waitFor(() => expect(countOf("monitor")).toBe("3"));
      expect(offScreen("monitor")).toBe(false);
      expect(offScreen("page")).toBe(true);
      expect(offScreen("phone")).toBe(true);
    });

    // On the phone too, on its home screen: an app takes the whole screen.
    it("on the phone's home screen, stays in view", async () => {
      useCameraView.setState({ view: "phoneOs" });
      renderAll();
      await waitFor(() => expect(offScreen("phone")).toBe(false));
      expect(hidden("phone")).toBe(false);
      expect(offScreen("monitor")).toBe(true);
    });

    it("with an app open on the phone, peeks in there", async () => {
      useCameraView.setState({ view: "phoneOs" });
      useOsStore.getState().open("todo");
      renderAll();
      await waitFor(() => expect(offScreen("phone")).toBe(true));
      const peek = watchPeek("phone");
      act(() => useEggs.getState().find("record"));
      expect((await peek).at(-1)).toBe("3");
    }, 8000);

    it("goes when an app opens on the phone, and back when it closes", async () => {
      useCameraView.setState({ view: "phoneOs" });
      renderAll();
      act(() => useOsStore.getState().open("todo"));
      await waitFor(() => expect(offScreen("phone")).toBe(true));
      act(() => useOsStore.setState({ windows: [] }));
      await waitFor(() => expect(offScreen("phone")).toBe(false));
    });
  });
});
