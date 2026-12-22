import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The module keeps whether it's on and what's waiting: a fresh copy each
// test, with the egg store it watches.
const load = () => import("./analytics");
let useEggs;
const umamiScript = () =>
  document.head.querySelector('script[src="https://cloud.umami.is/script.js"]');

beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  ({ useEggs } = await import("../eggs/eggStore"));
  useEggs.setState({ found: [], queue: [], chapters: [], answers: {} });
});
afterEach(() => {
  umamiScript()?.remove();
  delete window.umami;
});

const on = { prod: true, debug: false, websiteId: "site-id" };

describe("loadAnalytics", () => {
  it("adds Umami's script on the built site, for borta.eu only", async () => {
    const { loadAnalytics } = await load();
    loadAnalytics(on);
    const script = umamiScript();
    expect(script.dataset.websiteId).toBe("site-id");
    expect(script.dataset.domains).toBe("borta.eu");
  });

  it.each([
    ["in development", { ...on, prod: false }],
    ["with #debug", { ...on, debug: true }],
    ["without a website id", { ...on, websiteId: "" }],
  ])("adds nothing %s", async (_, options) => {
    const { loadAnalytics } = await load();
    loadAnalytics(options);
    expect(umamiScript()).toBeNull();
  });
});

describe("track", () => {
  it("does nothing when analytics is off", async () => {
    const { track } = await load();
    window.umami = { track: vi.fn() };
    track("achievement", { id: "chair" });
    expect(window.umami.track).not.toHaveBeenCalled();
  });

  // Achievements can come before the script does: they wait for it.
  it("keeps what comes before the script and sends it once it's in", async () => {
    const { loadAnalytics, track } = await load();
    loadAnalytics(on);
    track("achievement", { id: "chair" });
    window.umami = { track: vi.fn() };
    umamiScript().dispatchEvent(new Event("load"));
    expect(window.umami.track).toHaveBeenCalledWith("achievement", {
      id: "chair",
    });
    track("chapter", { chapter: 2 });
    expect(window.umami.track).toHaveBeenLastCalledWith("chapter", {
      chapter: 2,
    });
  });
});

describe("watchAnalytics", () => {
  let tracked;
  let stop;
  beforeEach(async () => {
    const { loadAnalytics, watchAnalytics } = await load();
    loadAnalytics(on);
    tracked = vi.fn();
    window.umami = { track: tracked };
    umamiScript().dispatchEvent(new Event("load"));
    stop = watchAnalytics();
  });
  afterEach(() => stop());

  it("sends each achievement found, once", () => {
    useEggs.getState().find("chair");
    useEggs.getState().find("chair");
    useEggs.getState().find("duck");
    expect(tracked.mock.calls).toEqual([
      ["achievement", { id: "chair" }],
      ["achievement", { id: "duck" }],
    ]);
  });

  it("sends a reset, with how many there were", () => {
    useEggs.setState({ found: ["chair", "duck"] });
    useEggs.getState().reset();
    expect(tracked).toHaveBeenLastCalledWith("achievements-reset", {
      found: 2,
    });
  });
});

describe("trackChapter", () => {
  it("sends each chapter once a visit", async () => {
    const { loadAnalytics, trackChapter } = await load();
    loadAnalytics(on);
    window.umami = { track: vi.fn() };
    umamiScript().dispatchEvent(new Event("load"));
    trackChapter(1);
    trackChapter(1);
    trackChapter(3);
    expect(window.umami.track.mock.calls).toEqual([
      ["chapter", { chapter: 1 }],
      ["chapter", { chapter: 3 }],
    ]);
  });
});
