import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RIDDLES } from "../os/movies";
import { CHAPTERS, PLAYLIST, PROJECTS, eggById } from "./eggs";

const STORAGE_KEY = "borta-easter-eggs";

const addTo = (list, item) => (list.includes(item) ? list : [...list, item]);

// The easter eggs found so far, kept across visits. `queue` holds the
// achievements still to show, one at a time; `answers` the artist picked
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
      },

      // The first achievement in the queue has been shown.
      shown: () => set({ queue: get().queue.slice(1) }),

      seeChapter: (n) => {
        const chapters = addTo(get().chapters, n);
        set({ chapters });
        if (CHAPTERS.every((c) => chapters.includes(c))) get().find("chapters");
      },

      openProject: (id) => {
        const projects = addTo(get().projects, id);
        set({ projects });
        if (PROJECTS.every((p) => projects.includes(p))) get().find("projects");
      },

      answer: (id, artist) => {
        const answers = { ...get().answers, [id]: artist };
        set({ answers });
        const { found } = get();
        const solved = PLAYLIST.every(
          (egg) => found.includes(egg.id) && answers[egg.id] === egg.artist
        );
        if (solved) get().find("playlist");
      },

      answerMovie: (clue, movie) => {
        const movieAnswers = { ...get().movieAnswers, [clue]: movie };
        set({ movieAnswers });
        const right = RIDDLES.filter((r) => movieAnswers[r.clue] === r.movie);
        // Halfway there: half the clues, rounded up, however many there are.
        if (right.length >= Math.ceil(RIDDLES.length / 2)) {
          get().find("halfway");
        }
        if (right.length === RIDDLES.length) get().find("movies");
      },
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
