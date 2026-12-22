import { create } from "zustand";
import { lightTheme, darkTheme } from "../themes";

export const useTheme = create((set, get) => ({
  isLight: true,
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
  getActualTheme: () => {
    const { isLight } = get();
    return isLight ? lightTheme : darkTheme;
  },
}));
