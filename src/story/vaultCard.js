import { create } from "zustand";

// Whether the chapter 1 card is open, and whether it has been shown yet (so
// the side tab can bring it back).
export const useVaultCard = create((set) => ({
  open: false,
  seen: false,
  show: () => set({ open: true, seen: true }),
  close: () => set({ open: false }),
}));
