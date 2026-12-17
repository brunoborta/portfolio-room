import { create } from "zustand";

// `?intro=none` goes straight to the room once it has loaded.
export const introSkipped = (search) =>
  new URLSearchParams(search).get("intro") === "none";

export const useIntro = create((set) => ({
  introCompleted: false,
  setIntroCompleted: (value) => set({ introCompleted: value }),
  loadingCompleted: false,
  completeLoading: (skipIntro) =>
    set(
      skipIntro
        ? { loadingCompleted: true, introCompleted: true }
        : { loadingCompleted: true }
    ),
}));
