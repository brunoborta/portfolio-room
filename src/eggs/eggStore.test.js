import { beforeEach, describe, expect, it } from "vitest";
import { EGGS, PLAYLIST } from "./eggs";
import { useEggs } from "./eggStore";

const reset = () =>
  useEggs.setState({
    found: [],
    queue: [],
    chapters: [],
    projects: [],
    answers: {},
  });

describe("easter eggs", () => {
  beforeEach(() => {
    localStorage.clear();
    reset();
  });

  it("has thirteen, each named after a song", () => {
    expect(EGGS).toHaveLength(13);
    expect(PLAYLIST).toHaveLength(12);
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

  describe("the playlist", () => {
    const answerAll = (wrong) =>
      PLAYLIST.forEach((egg, i) =>
        useEggs
          .getState()
          .answer(egg.id, i === 0 && wrong ? "Europe" : egg.artist)
      );
    const findAll = () =>
      PLAYLIST.forEach((egg) => useEggs.getState().find(egg.id));

    it("keeps each answer, across visits", () => {
      useEggs.getState().answer("chair", "Madonna");
      expect(useEggs.getState().answers).toEqual({ chair: "Madonna" });
      const saved = JSON.parse(localStorage.getItem("borta-easter-eggs"));
      expect(saved.state.answers).toEqual({ chair: "Madonna" });
    });

    it("finds the last egg once every song has its artist", () => {
      findAll();
      answerAll(true);
      expect(useEggs.getState().found).not.toContain("playlist");
      useEggs.getState().answer(PLAYLIST[0].id, PLAYLIST[0].artist);
      expect(useEggs.getState().found).toContain("playlist");
    });

    it("needs every other egg found first", () => {
      answerAll(false);
      expect(useEggs.getState().found).toEqual([]);
    });
  });
});
