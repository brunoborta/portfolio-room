import { create } from "zustand";

// The story's chapters that open as a card in the page. The others are told
// by places the camera goes to (the monitors, the Cristo).
export const CHAPTERS = {
  1: {
    title: "My Work Vault",
    paragraphs: [
      "Welcome to my digital lair! This is where all the magic happens—literally.",
      "What you're seeing here is a 3D model of my actual room, the epicenter of my creativity.",
      "Pull up a chair (virtually), relax, and take a look around. Spoiler alert: this is where I turn tea into code (because for some reason, coffee is not my thing).",
    ],
  },
};

export const useChapter = create((set) => ({
  open: null,
  openChapter: (chapter) => set({ open: chapter }),
  close: () => set({ open: null }),
}));
