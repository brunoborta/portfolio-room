import { create } from "zustand";

// Whether the chapter 1 card is open, whether it has been shown yet (so
// the side tab can bring it back), and whether it comes in at once: only
// the first opening, after the intro, waits for the room to come in.
export const useVaultCard = create((set) => ({
  open: false,
  seen: false,
  instant: false,
  show: () => set({ open: true, seen: true }),
  reopen: () => set({ open: true, seen: true, instant: true }),
  close: () => set({ open: false }),
}));
