import { create } from "zustand";
import { lightTheme, darkTheme } from "../themes";

// `isLight` is the visitor's choice: the toggle and the sky follow it at
// once. `lit` is what the page and the room's own colors show: on a switch
// it follows COLORS_FOLLOW seconds later, once the sky has mostly come in
// and the room's light (nightTimeline) has started to change.
export const COLORS_FOLLOW = 0.7;

export const useTheme = create((set, get) => ({
  isLight: true,
  lit: true,
  setIsLight: (value) => set({ isLight: value }),
  toggleTheme: () => set((state) => ({ isLight: !state.isLight })),
  // The room asleep (The Sound of Silence) is dark whatever the visitor
  // chose; it wakes up in their theme. While asleep, `asleep` holds it.
  asleep: null,
  fallAsleep: () =>
    set((state) => ({ asleep: { wasLight: state.isLight }, isLight: false })),
  wakeUp: () =>
    set((state) =>
      state.asleep ? { isLight: state.asleep.wasLight, asleep: null } : {}
    ),
  // The colors the page shows now.
  getActualTheme: () => (get().lit ? lightTheme : darkTheme),
}));

let following = null;
useTheme.subscribe((state, previous) => {
  if (state.isLight === previous.isLight) return;
  clearTimeout(following);
  following = setTimeout(
    () => useTheme.setState({ lit: useTheme.getState().isLight }),
    COLORS_FOLLOW * 1000
  );
});
