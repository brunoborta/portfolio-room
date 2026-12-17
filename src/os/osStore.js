import { create } from "zustand";
import { DESKTOP, entries } from "./fileSystem";

const CASCADE = 24;
const FIRST = { x: 120, y: 40 };
const DEFAULT_SIZE = { w: 420, h: 300 };

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const fit = (x, y, w, h) => ({
  x: clamp(x, 0, DESKTOP.width - w),
  y: clamp(y, 0, DESKTOP.height - h),
});

let nextWindowId = 1;

const initialState = { windows: [], selectedId: null, showHidden: false };

export const useOsStore = create((set, get) => {
  const topZ = () => Math.max(0, ...get().windows.map((w) => w.z));

  return {
    ...initialState,

    open: (entryId) => {
      const existing = get().windows.find((w) => w.entryId === entryId);
      if (existing) {
        get().focus(existing.id);
        return;
      }
      const entry = entries[entryId];
      if (!entry) return;
      const size = entry.size ?? DEFAULT_SIZE;
      const w = Math.min(size.w, DESKTOP.width);
      const h = Math.min(size.h, DESKTOP.height);
      const last = get().windows.at(-1);
      const start = last ? { x: last.x + CASCADE, y: last.y + CASCADE } : FIRST;
      const opened = {
        id: `w${nextWindowId++}`,
        entryId,
        ...fit(start.x, start.y, w, h),
        w,
        h,
        z: topZ() + 1,
      };
      set({ windows: [...get().windows, opened] });
    },

    close: (windowId) =>
      set({ windows: get().windows.filter((w) => w.id !== windowId) }),

    focus: (windowId) => {
      const target = get().windows.find((w) => w.id === windowId);
      if (!target || target.z === topZ()) return;
      const z = topZ() + 1;
      set({
        windows: get().windows.map((w) =>
          w.id === windowId ? { ...w, z } : w
        ),
      });
    },

    moveWindow: (windowId, x, y) =>
      set({
        windows: get().windows.map((w) =>
          w.id === windowId ? { ...w, ...fit(x, y, w.w, w.h) } : w
        ),
      }),

    select: (entryId) => set({ selectedId: entryId }),

    setShowHidden: (showHidden) => set({ showHidden }),
  };
});

export const visibleEntries = (ids, showHidden, lookup = entries) =>
  ids.map((id) => lookup[id]).filter((e) => e && (showHidden || !e.hidden));
