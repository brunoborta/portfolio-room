import { create } from "zustand";

export const SCREENSAVER_DELAY_MS = 30000;

const PARENT = {
  os: "desk",
  text: "desk",
  // Two Worlds starts at the Cristo, in the room; zooming on its monitor
  // comes back to it.
  twoWorlds: "room",
  twoWorldsText: "twoWorlds",
  desk: "room",
  // On touch screens chapter 3 is the phone on the desk, and its apps open
  // from it.
  phone: "room",
  phoneOs: "phone",
  // On touch screens chapter 2 is the Cristo alone, its card telling Two
  // Worlds.
  cristo: "room",
  room: "room",
};

export const parentOf = (view) => PARENT[view];

let screensaverTimer;

// Named camera places. "room" is the whole-room view; every other place is
// owned by the CameraRig. The monitors' screensaver follows the view.
export const useCameraView = create((set, get) => ({
  view: "room",
  screensaver: true,

  setView: (view) => {
    const previous = get().view;
    clearTimeout(screensaverTimer);

    if (view !== "room") {
      set({ view, screensaver: false });
      return;
    }

    set({ view });
    if (previous !== "room") {
      screensaverTimer = setTimeout(
        () => set({ screensaver: true }),
        SCREENSAVER_DELAY_MS
      );
    }
  },

  back: () => get().setView(parentOf(get().view)),
}));
