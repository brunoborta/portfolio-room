import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackChapter } from "../services/analytics";
import { useTheme } from "../hooks/useTheme";
import { useOsStore } from "../os/osStore";
import { useCameraView } from "../stores/cameraView";
import { useVaultCard } from "../story/vaultCard";
import { useEggs } from "./eggStore";
import { watchEggs } from "./watchEggs";

vi.mock("../services/analytics", () => ({ trackChapter: vi.fn() }));

const found = () => useEggs.getState().found;

describe("watchEggs", () => {
  let stop;
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], chapters: [], projects: [] });
    useOsStore.setState({ windows: [], trashed: [], showHidden: false });
    useTheme.setState({ isLight: true, asleep: null });
    stop = watchEggs();
  });
  afterEach(() => stop());

  // Black or White: the theme switched, either way.
  it("finds a switch to the dark theme", () => {
    useTheme.getState().setIsLight(false);
    expect(found()).toEqual(["dark"]);
  });

  it("finds a switch back to the light theme", () => {
    stop();
    useTheme.setState({ isLight: false });
    stop = watchEggs();
    useTheme.getState().setIsLight(true);
    expect(found()).toEqual(["dark"]);
  });

  // The Sound of Silence turns the room dark and back: that isn't the
  // visitor's doing.
  it("doesn't find the switch while the room falls asleep or wakes", () => {
    useTheme.getState().fallAsleep();
    expect(useTheme.getState().isLight).toBe(false);
    expect(found()).toEqual([]);
    useTheme.getState().wakeUp();
    expect(useTheme.getState().isLight).toBe(true);
    expect(found()).toEqual([]);
  });

  it("wakes up in the theme it fell asleep in", () => {
    useTheme.getState().setIsLight(false);
    useTheme.getState().fallAsleep();
    useTheme.getState().wakeUp();
    expect(useTheme.getState().isLight).toBe(false);
  });

  it("counts the four chapters where they show", () => {
    useVaultCard.getState().show();
    useCameraView.setState({ view: "desk" });
    useCameraView.setState({ view: "twoWorlds" });
    expect(found()).not.toContain("chapters");
    useOsStore.getState().open("contact-me");
    expect(found()).toContain("chapters");
  });

  // Analytics counts how far visitors go: every chapter they reach.
  it("tells analytics each chapter reached", () => {
    vi.mocked(trackChapter).mockClear();
    useVaultCard.getState().show();
    useCameraView.setState({ view: "desk" });
    useOsStore.getState().open("contact-me");
    expect(vi.mocked(trackChapter).mock.calls).toEqual([[1], [3], [4]]);
  });

  // With a mouse chapter 2 is the Cristo framed with the monitor, 3 the
  // desk; on a touch screen 2 is the Cristo alone, 3 the phone on the desk.
  it.each([
    ["a mouse", "twoWorlds", "desk"],
    ["a touch screen", "cristo", "phone"],
  ])("counts chapters 2 and 3 with %s", (_, two, three) => {
    const chapters = () => useEggs.getState().chapters;
    useCameraView.setState({ view: two });
    expect(chapters()).toEqual([2]);
    useCameraView.setState({ view: "room" });
    useCameraView.setState({ view: three });
    expect(chapters()).toEqual([2, 3]);
  });

  it("finds the four chapters on a touch screen", () => {
    useVaultCard.getState().show();
    useCameraView.setState({ view: "cristo" });
    useCameraView.setState({ view: "phone" });
    expect(found()).not.toContain("chapters");
    useOsStore.getState().open("contact-me");
    expect(found()).toContain("chapters");
  });

  it("finds dragoncraft when it opens", () => {
    useOsStore.getState().open("dragoncraft");
    expect(found()).toEqual(["dragon"]);
  });

  it("finds dragoncraft when it runs from its project folder", () => {
    useOsStore.getState().open("project-1-exe");
    expect(found()).toEqual(["dragon"]);
  });

  it("finds oops when BortaOS is run inside itself", () => {
    useOsStore.getState().open("project-4-exe");
    expect(found()).toEqual(["oops"]);
  });

  it("finds the Monty Python song when the Black Knight's picture opens", () => {
    useOsStore.getState().open("movie-scratch");
    expect(found()).toContain("scratch");
  });

  it("finds the trash when something is deleted", () => {
    useOsStore.getState().trash("todo");
    expect(found()).toEqual(["trash"]);
  });

  it("finds the projects once all were opened", () => {
    ["project-1", "project-2", "project-3", "project-4"].forEach((id) =>
      useOsStore.getState().open(id)
    );
    expect(found()).toEqual(["projects"]);
  });

  // könig.jpg, hidden in Photos: about-me.txt says to go and check it.
  it("finds the king when könig.jpg opens", () => {
    useOsStore.getState().open("koenig");
    expect(found()).toEqual(["king"]);
  });

  // Found as the hidden files show, on the monitor or on the phone; not
  // when one opens, nor when they hide again.
  it("finds the hidden files when Show hidden files turns on", () => {
    useOsStore.getState().open("poem");
    expect(found()).toEqual([]);
    useOsStore.getState().setShowHidden(true);
    expect(found()).toEqual(["hidden"]);
    useOsStore.getState().setShowHidden(false);
    expect(found()).toEqual(["hidden"]);
  });

  it("stops watching", () => {
    stop();
    useTheme.getState().setIsLight(false);
    expect(found()).toEqual([]);
    stop = () => {};
  });
});
