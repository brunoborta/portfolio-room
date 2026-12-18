import { beforeEach, describe, expect, it } from "vitest";
import { EGGS } from "./eggs";
import { useEggs } from "./eggStore";

const reset = () =>
  useEggs.setState({ found: [], queue: [], chapters: [], projects: [] });

describe("easter eggs", () => {
  beforeEach(() => {
    localStorage.clear();
    reset();
  });

  it("has twelve, each named after a song", () => {
    expect(EGGS).toHaveLength(12);
    expect(EGGS.find((e) => e.id === "chapters").song).toBe("Links 2 3 4");
  });

  it("finds an egg once, and queues its achievement once", () => {
    useEggs.getState().find("chair");
    useEggs.getState().find("chair");
    expect(useEggs.getState().found).toEqual(["chair"]);
    expect(useEggs.getState().queue).toEqual(["chair"]);
  });

  it("ignores ids that are not eggs", () => {
    useEggs.getState().find("nope");
    expect(useEggs.getState().found).toEqual([]);
  });

  it("shows achievements one after another", () => {
    useEggs.getState().find("chair");
    useEggs.getState().find("dark");
    useEggs.getState().shown();
    expect(useEggs.getState().queue).toEqual(["dark"]);
  });

  it("finds the chapters egg once all four were seen, in any order", () => {
    const { seeChapter } = useEggs.getState();
    [3, 1, 1, 4].forEach(seeChapter);
    expect(useEggs.getState().found).not.toContain("chapters");
    seeChapter(2);
    expect(useEggs.getState().found).toContain("chapters");
  });

  it("finds the projects egg once every project was opened", () => {
    const { openProject } = useEggs.getState();
    ["project-1", "project-2", "project-3"].forEach(openProject);
    expect(useEggs.getState().found).not.toContain("projects");
    openProject("project-4");
    expect(useEggs.getState().found).toContain("projects");
  });

  it("keeps what was found across visits, but not the queue", () => {
    useEggs.getState().find("chair");
    const saved = JSON.parse(localStorage.getItem("borta-easter-eggs"));
    expect(saved.state.found).toEqual(["chair"]);
    expect(saved.state.queue).toBeUndefined();
  });
});
