import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CHAPTERS, PROJECTS, eggById } from "./eggs";

const addTo = (list, item) => (list.includes(item) ? list : [...list, item]);

// The easter eggs found so far, kept across visits. `queue` holds the
// achievements still to show, one at a time.
export const useEggs = create(
  persist(
    (set, get) => ({
      found: [],
      queue: [],
      chapters: [],
      projects: [],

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
    }),
    {
      name: "borta-easter-eggs",
      partialize: ({ found, chapters, projects }) => ({
        found,
        chapters,
        projects,
      }),
    }
  )
);

// For event handlers: finds the egg without subscribing to the store.
export const findEgg = (id) => useEggs.getState().find(id);
