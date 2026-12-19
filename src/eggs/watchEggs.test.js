import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useTheme } from "../hooks/useTheme";
import { useOsStore } from "../os/osStore";
import { useCameraView } from "../stores/cameraView";
import { useVaultCard } from "../story/vaultCard";
import { useEggs } from "./eggStore";
import { watchEggs } from "./watchEggs";

const found = () => useEggs.getState().found;

describe("watchEggs", () => {
  let stop;
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], chapters: [], projects: [] });
    useOsStore.setState({ windows: [], trashed: [] });
    useTheme.setState({ isLight: true });
    stop = watchEggs();
  });
  afterEach(() => stop());

  it("finds dark mode", () => {
    useTheme.getState().setIsLight(false);
    expect(found()).toEqual(["dark"]);
  });

  it("counts the four chapters where they show", () => {
    useVaultCard.getState().show();
    useCameraView.setState({ view: "desk" });
    useCameraView.setState({ view: "twoWorlds" });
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

  it("finds a hidden file when one opens", () => {
    useOsStore.getState().open("poem");
    expect(found()).toEqual(["hidden"]);
  });

  it("stops watching", () => {
    stop();
    useTheme.getState().setIsLight(false);
    expect(found()).toEqual([]);
    stop = () => {};
  });
});
