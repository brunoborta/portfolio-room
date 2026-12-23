import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RIDDLES } from "../os/movies";
import { CHAPTERS, PLAYLIST, PROJECTS, eggById } from "./eggs";

const STORAGE_KEY = "borta-easter-eggs";

const addTo = (list, item) => (list.includes(item) ? list : [...list, item]);

// The eggs that come from adding up steps, in the order they are given.
function earned({ found, chapters, projects, answers, movieAnswers }) {
  const ids = [];
  if (CHAPTERS.every((c) => chapters.includes(c))) ids.push("chapters");
  if (PROJECTS.every((p) => projects.includes(p))) ids.push("projects");
  const right = RIDDLES.filter((r) => movieAnswers[r.clue] === r.movie);
  // Halfway there: half the clues, rounded up, however many there are.
  if (right.length >= Math.ceil(RIDDLES.length / 2)) ids.push("halfway");
  if (right.length === RIDDLES.length) ids.push("movies");
  const solved = PLAYLIST.every(
    (egg) => found.includes(egg.id) && answers[egg.id] === egg.artist
  );
  if (solved) ids.push("playlist");
  return ids;
}

// The easter eggs found so far, kept across visits. `queue` holds the
// achievements on screen, oldest first, each shown for its own time; `answers` the artist picked
// for each song in playlist.xls, `movieAnswers` the movie picked for each
// clue in watchlist.xls.
export const useEggs = create(
  persist(
    (set, get) => ({
      found: [],
      queue: [],
      chapters: [],
      projects: [],
      answers: {},
      movieAnswers: {},

      find: (id) => {
        const { found, queue } = get();
        if (!eggById[id] || found.includes(id)) return;
        set({ found: [...found, id], queue: [...queue, id] });
        // The last egg found can complete the playlist already answered.
        get().check();
      },

      // Finds every egg that what was done so far already earns. Runs after
      // each step, and when the saved progress is loaded: an achievement
      // added after a visit is then given for what was done back then.
      check: () => earned(get()).forEach((id) => get().find(id)),

      // The achievement `id` has been shown.
      shown: (id) => set({ queue: get().queue.filter((q) => q !== id) }),

      seeChapter: (n) => {
        set({ chapters: addTo(get().chapters, n) });
        get().check();
      },

      openProject: (id) => {
        set({ projects: addTo(get().projects, id) });
        get().check();
      },

      answer: (id, artist) => {
        set({ answers: { ...get().answers, [id]: artist } });
        get().check();
      },

      answerMovie: (clue, movie) => {
        set({ movieAnswers: { ...get().movieAnswers, [clue]: movie } });
        get().check();
      },

      // No achievement, nor any step towards one. resetEggs() also undoes
      // what finding some left in BortaOS.
      reset: () =>
        set({
          found: [],
          queue: [],
          chapters: [],
          projects: [],
          answers: {},
          movieAnswers: {},
        }),
    }),
    {
      name: STORAGE_KEY,
      partialize: ({ found, chapters, projects, answers, movieAnswers }) => ({
        found,
        chapters,
        projects,
        answers,
        movieAnswers,
      }),
      onRehydrateStorage: () => (state) => state?.check(),
    }
  )
);

// Every tab keeps its own copy of the progress in memory and saves all of
// it on each change: a tab left open would save its old copy over what
// another tab found since. So when another tab saves, the browser tells
// this one ("storage" fires in every other tab of the site), and it takes
// the saved progress in. `queue` isn't saved, so achievements still to show
// here stay.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) useEggs.persist.rehydrate();
});

// For event handlers: finds the egg without subscribing to the store.
export const findEgg = (id) => useEggs.getState().find(id);
