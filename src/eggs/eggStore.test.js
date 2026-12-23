import { beforeEach, describe, expect, it } from "vitest";
import { EGGS, PLAYLIST, PROJECTS, RARITIES } from "./eggs";
import { RIDDLES } from "../os/movies";
import { useEggs } from "./eggStore";

const reset = () =>
  useEggs.setState({
    found: [],
    queue: [],
    chapters: [],
    projects: [],
    answers: {},
    movieAnswers: {},
  });

describe("easter eggs", () => {
  beforeEach(() => {
    localStorage.clear();
    reset();
  });

  // achievements.exe shows what each one took and how rare it is.
  it("says, for each, what it took and how rare it is", () => {
    for (const egg of EGGS) {
      expect(RARITIES).toContain(egg.rarity);
      expect(egg.how).toMatch(/^[A-Z].*\.$/);
    }
    const count = (rarity) => EGGS.filter((e) => e.rarity === rarity).length;
    expect(RARITIES.map(count)).toEqual([8, 6, 5, 4]);
    expect(EGGS.find((e) => e.id === "king").rarity).toBe("Epic");
  });

  it("has twenty-three, each named after a song", () => {
    expect(EGGS).toHaveLength(23);
    expect(PLAYLIST).toHaveLength(22);
    expect(EGGS.find((e) => e.id === "oops").song).toBe(
      "Oops!... I Did It Again"
    );
    expect(EGGS.find((e) => e.id === "dragon")).toMatchObject({
      song: "My Favourite Game",
      artist: "The Cardigans",
    });
    const songOf = (id) => {
      const { song, artist } = EGGS.find((e) => e.id === id);
      return `${song} - ${artist}`;
    };
    expect(songOf("record")).toBe("Video Killed the Radio Star - The Buggles");
    expect(songOf("bin")).toBe("Smells Like Teen Spirit - Nirvana");
    expect(songOf("dark")).toBe("Black or White - Michael Jackson");
    expect(songOf("projects")).toBe("Work - Rihanna");
    expect(songOf("hidden")).toBe(
      "I Still Haven't Found What I'm Looking For - U2"
    );
    expect(songOf("snake")).toBe("Anaconda - Nicki Minaj");
    expect(songOf("email")).toBe(
      "Signed, Sealed, Delivered (I'm Yours) - Stevie Wonder"
    );
    expect(songOf("scratch")).toBe(
      "Always Look on the Bright Side of Life - Monty Python"
    );
    expect(songOf("king")).toBe("Hail to the King - Avenged Sevenfold");
    expect(songOf("duck")).toBe("Duck and Run - 3 Doors Down");
    expect(songOf("pressure")).toBe("Under Pressure - Queen");
    expect(songOf("time")).toBe("Time - Pink Floyd");
    expect(songOf("shake")).toBe("Shake It Off - Taylor Swift");
    expect(songOf("silence")).toBe("The Sound of Silence - Simon & Garfunkel");
    expect(songOf("halfway")).toBe("One Step Closer - Linkin Park");
    expect(songOf("movies")).toBe(
      "(I've Had) The Time of My Life - Bill Medley & Jennifer Warnes"
    );
    expect(EGGS.at(-1).id).toBe("playlist");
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

  // Each achievement shows for its own time: any can be done first.
  it("takes away the achievement that was shown, whichever it is", () => {
    useEggs.getState().find("chair");
    useEggs.getState().find("dark");
    useEggs.getState().shown("dark");
    expect(useEggs.getState().queue).toEqual(["chair"]);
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

  describe("watchlist.xls", () => {
    it("finds the movies egg once every clue has its movie", () => {
      const [first, ...rest] = RIDDLES;
      useEggs.getState().answerMovie(first.clue, "wrong");
      rest.forEach((r) => useEggs.getState().answerMovie(r.clue, r.movie));
      expect(useEggs.getState().found).not.toContain("movies");
      useEggs.getState().answerMovie(first.clue, first.movie);
      expect(useEggs.getState().found).toContain("movies");
    });

    // Half the clues, rounded up: 5 of 10 today, 6 of 11 if one is added.
    it("finds One Step Closer at half the movies right", () => {
      const half = Math.ceil(RIDDLES.length / 2);
      const pick = (r) => useEggs.getState().answerMovie(r.clue, r.movie);
      RIDDLES.slice(half, half + 2).forEach((r) =>
        useEggs.getState().answerMovie(r.clue, "wrong")
      );
      RIDDLES.slice(0, half - 1).forEach(pick);
      expect(useEggs.getState().found).not.toContain("halfway");
      pick(RIDDLES[half - 1]);
      expect(useEggs.getState().found).toEqual(["halfway"]);
      RIDDLES.slice(half).forEach(pick);
      expect(useEggs.getState().found).toEqual(["halfway", "movies"]);
    });

    it("keeps each answer, across visits", () => {
      useEggs.getState().answerMovie("scratch", "The Room");
      const saved = JSON.parse(localStorage.getItem("borta-easter-eggs"));
      expect(saved.state.movieAnswers).toEqual({ scratch: "The Room" });
    });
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

  // A visitor who came before an achievement existed: what they did then
  // is saved, but the check that gives it never runs again.
  describe("achievements added after a visit", () => {
    const KEY = "borta-easter-eggs";
    const cameBack = async (state) => {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          state: {
            found: [],
            chapters: [],
            projects: [],
            answers: {},
            movieAnswers: {},
            ...state,
          },
          version: 0,
        })
      );
      await useEggs.persist.rehydrate();
    };
    const allMovies = Object.fromEntries(RIDDLES.map((r) => [r.clue, r.movie]));

    it("gives One Step Closer to whoever had every movie right", async () => {
      await cameBack({ found: ["movies"], movieAnswers: allMovies });
      expect(useEggs.getState().found).toEqual(["movies", "halfway"]);
      expect(useEggs.getState().queue).toEqual(["halfway"]);
    });

    it("gives both movie achievements, halfway first", async () => {
      await cameBack({ movieAnswers: allMovies });
      expect(useEggs.getState().found).toEqual(["halfway", "movies"]);
    });

    it("gives chapters and projects already seen", async () => {
      await cameBack({ chapters: [1, 2, 3, 4], projects: PROJECTS });
      expect(useEggs.getState().found).toEqual(["chapters", "projects"]);
    });

    it("gives nothing that was not earned", async () => {
      await cameBack({ found: ["chair"], chapters: [1, 2] });
      expect(useEggs.getState().found).toEqual(["chair"]);
      expect(useEggs.getState().queue).toEqual([]);
    });
  });

  describe("the last egg found after the playlist was answered", () => {
    it("gives The Final Countdown", () => {
      const [last, ...others] = PLAYLIST;
      others.forEach((egg) => useEggs.getState().find(egg.id));
      PLAYLIST.forEach((egg) => useEggs.getState().answer(egg.id, egg.artist));
      expect(useEggs.getState().found).not.toContain("playlist");
      useEggs.getState().find(last.id);
      expect(useEggs.getState().found).toContain("playlist");
    });
  });

  // Another tab, open at the same time, saves its progress: the browser
  // tells this tab with a "storage" event.
  describe("across tabs", () => {
    const KEY = "borta-easter-eggs";
    const savedInAnotherTab = (state) => {
      const value = JSON.stringify({ state, version: 0 });
      localStorage.setItem(KEY, value);
      window.dispatchEvent(
        new StorageEvent("storage", { key: KEY, newValue: value })
      );
    };
    const saved = () => JSON.parse(localStorage.getItem(KEY)).state;

    it("takes what another tab found", () => {
      savedInAnotherTab({
        found: ["chair"],
        chapters: [],
        projects: [],
        answers: {},
        movieAnswers: { scratch: RIDDLES[0].movie },
      });
      expect(useEggs.getState().found).toEqual(["chair"]);
      expect(useEggs.getState().movieAnswers).toEqual({
        scratch: RIDDLES[0].movie,
      });
    });

    it("never saves an old copy over another tab's progress", () => {
      const [first, ...rest] = RIDDLES;
      savedInAnotherTab({
        found: ["chair"],
        chapters: [],
        projects: [],
        answers: {},
        movieAnswers: Object.fromEntries(rest.map((r) => [r.clue, r.movie])),
      });
      useEggs.getState().answerMovie(first.clue, first.movie);
      expect(saved().found).toEqual(["chair", "halfway", "movies"]);
      expect(Object.keys(saved().movieAnswers)).toHaveLength(RIDDLES.length);
    });

    it("keeps the achievements still to show here", () => {
      useEggs.getState().find("dark");
      savedInAnotherTab({
        found: ["dark", "chair"],
        chapters: [],
        projects: [],
        answers: {},
        movieAnswers: {},
      });
      expect(useEggs.getState().queue).toEqual(["dark"]);
    });

    it("ignores other keys", () => {
      useEggs.getState().find("dark");
      window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
      expect(useEggs.getState().found).toEqual(["dark"]);
    });
  });

  // #debug's reset, to test from a first visit again.
  it("resets every achievement and the steps towards them", () => {
    const eggs = useEggs.getState();
    eggs.find("dark");
    eggs.seeChapter(1);
    eggs.openProject(PROJECTS[0]);
    eggs.answer("dark", "Michael Jackson");
    eggs.answerMovie("scratch", "Monty Python and the Holy Grail");
    useEggs.getState().reset();
    expect(useEggs.getState()).toMatchObject({
      found: [],
      queue: [],
      chapters: [],
      projects: [],
      answers: {},
      movieAnswers: {},
    });
    expect(
      JSON.parse(localStorage.getItem("borta-easter-eggs")).state.found
    ).toEqual([]);
  });
});
