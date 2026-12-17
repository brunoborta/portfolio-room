import { create } from "zustand";
import { DESKTOP, desktopIds, entries } from "./fileSystem";

const CASCADE = 24;
const FIRST = { x: 120, y: 40 };
const DEFAULT_SIZE = { w: 420, h: 300 };

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const fit = (x, y, w, h) => ({
  x: clamp(x, 0, DESKTOP.width - w),
  y: clamp(y, 0, DESKTOP.height - h),
});

let nextWindowId = 1;

// Deleting is for the visit only: a reload brings every file back, with its
// original text.
const initialState = {
  windows: [],
  selectedId: null,
  showHidden: false,
  // Deleted files, in the trash.
  trashed: [],
  // Text files as the visitor rewrote them, by id.
  texts: {},
  // The right-click menu: the entry it is for and where, in desktop pixels.
  menu: null,
  // Desktop icons the visitor moved, by id: their centers in desktop pixels.
  positions: {},
  // The file being dragged and the pointer, in desktop pixels.
  dragging: null,
};

// An icon is 160 px wide with its name; its center stays this far in.
const ICON_MARGIN = { x: 80, y: 48 };

// An entry and everything inside it, as window entry ids.
const withChildren = (id) => [id, ...(entries[id]?.children ?? [])];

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

    trash: (entryId) => {
      const { trashed, windows } = get();
      if (entryId === "trash" || !entries[entryId]) return;
      // Nothing is deleted from the trash itself.
      if (trashed.includes(entryId)) return;
      const closing = withChildren(entryId);
      set({
        trashed: [...trashed, entryId],
        windows: windows.filter((w) => !closing.includes(w.entryId)),
        selectedId: null,
        menu: null,
      });
    },

    restore: (entryId) =>
      set({ trashed: get().trashed.filter((id) => id !== entryId) }),

    textOf: (entryId) =>
      get().texts[entryId] ?? entries[entryId]?.content ?? "",

    write: (entryId, text) =>
      set({ texts: { ...get().texts, [entryId]: text } }),

    setDragging: (dragging) => set({ dragging }),

    // Where a dragged file lands: the trash deletes it, the desktop moves a
    // desktop icon (and brings it back out of the trash), anything else
    // leaves it where it was. A folder's file only goes back to its folder.
    dropOn: (entryId, target, point) => {
      if (target === "trash") {
        get().trash(entryId);
        return;
      }
      if (target !== "desktop") return;
      if (get().trashed.includes(entryId)) get().restore(entryId);
      if (!desktopIds.includes(entryId)) return;
      const x = clamp(point.x, ICON_MARGIN.x, DESKTOP.width - ICON_MARGIN.x);
      const y = clamp(point.y, ICON_MARGIN.y, DESKTOP.height - ICON_MARGIN.y);
      set({ positions: { ...get().positions, [entryId]: { x, y } } });
    },

    openMenu: (entryId, x, y) => set({ menu: { entryId, x, y } }),

    closeMenu: () => set({ menu: null }),
  };
});

export const visibleEntries = (
  ids,
  showHidden,
  lookup = entries,
  removed = new Set()
) =>
  ids
    .filter((id) => !removed.has(id))
    .map((id) => lookup[id])
    .filter((e) => e && (showHidden || !e.hidden));
