import { create } from "zustand";
import { DESKTOP, desktopIds, entries } from "./fileSystem";

const CASCADE = 24;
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
  // `inside`: opened in a folder's empty space, not on the folder's icon.
  menu: null,
  // Desktop icons the visitor moved, by id: their centers in desktop pixels.
  positions: {},
  // Where files were moved to, by id: "desktop" or a folder's id.
  locations: {},
  // The file being dragged and the pointer, in desktop pixels.
  dragging: null,
};

// An icon is 160 px wide with its name; its center stays this far in.
const ICON_MARGIN = { x: 80, y: 48 };

// Where each file starts: on the desktop, or in the folder listing it.
const startingLocation = Object.fromEntries([
  ...desktopIds.map((id) => [id, "desktop"]),
  ...Object.values(entries).flatMap((folder) =>
    (folder.children ?? []).map((id) => [id, folder.id])
  ),
]);

// Where an icon lands on the desktop when it has no place of its own there.
const DESKTOP_CENTER = { x: DESKTOP.width / 2, y: DESKTOP.height / 2 };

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
      // A .url file is a link: its page opens in a new tab, not a window.
      if (entry.type === "url") {
        window.open(entry.url, "_blank", "noopener,noreferrer");
        return;
      }
      const size = entry.size ?? DEFAULT_SIZE;
      const w = Math.min(size.w, DESKTOP.width);
      const h = Math.min(size.h, DESKTOP.height);
      const last = get().windows.at(-1);
      // A file may say where its window opens (`at`); the others cascade
      // from the middle of the desktop, away from the bottom-left corner
      // where the achievements counter peeks.
      const cascade = last
        ? { x: last.x + CASCADE, y: last.y + CASCADE }
        : {
            x: Math.round((DESKTOP.width - w) / 2),
            y: Math.round((DESKTOP.height - h) / 2),
          };
      const start = entry.at ?? cascade;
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

    // "desktop" or the id of the folder holding the file.
    locationOf: (entryId) =>
      get().locations[entryId] ?? startingLocation[entryId],

    // The files in a folder (or on the desktop), trash aside, in file
    // system order.
    childrenOf: (place) =>
      Object.keys(entries).filter(
        (id) => get().locationOf(id) === place && !get().trashed.includes(id)
      ),

    // A file and everything inside it, folders within folders included.
    withContents: (entryId) => [
      entryId,
      ...get()
        .childrenOf(entryId)
        .flatMap((id) => get().withContents(id)),
    ],

    // Whether `entryId` is `folderId` or holds it, however deep.
    contains: (entryId, folderId) => {
      for (
        let at = folderId;
        at && at !== "desktop";
        at = get().locationOf(at)
      ) {
        if (at === entryId) return true;
      }
      return false;
    },

    trash: (entryId) => {
      const { trashed, windows } = get();
      if (entryId === "trash" || !entries[entryId]) return;
      // Nothing is deleted from the trash itself.
      if (trashed.includes(entryId)) return;
      const closing = get().withContents(entryId);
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

    // Whether dropping a file on `target` would do something: the trash
    // takes what isn't in it yet, a folder what isn't in it already (and
    // never itself, nor the trash). The desktop and other windows aren't
    // drop targets to light up.
    accepts: (entryId, target) => {
      const inTrash = get().trashed.includes(entryId);
      if (target === "trash") return entryId !== "trash" && !inTrash;
      const folder = target?.split("folder:")[1];
      if (!folder || entryId === "trash") return false;
      if (get().contains(entryId, folder)) return false;
      return inTrash || get().locationOf(entryId) !== folder;
    },

    // Where a dragged file lands: the trash deletes it; the desktop, or a
    // folder ("folder:<id>"), moves it there, bringing it back out of the
    // trash; anything else leaves it where it was. A folder never goes into
    // itself, and the trash stays on the desktop.
    dropOn: (entryId, target, point) => {
      if (target === "trash") {
        get().trash(entryId);
        return;
      }
      const place =
        target === "desktop" ? "desktop" : target?.split("folder:")[1];
      if (!place) return;
      if (
        place !== "desktop" &&
        (entryId === "trash" || get().contains(entryId, place))
      )
        return;
      if (get().trashed.includes(entryId)) get().restore(entryId);
      const update = { locations: { ...get().locations, [entryId]: place } };
      if (place === "desktop") {
        const x = clamp(point.x, ICON_MARGIN.x, DESKTOP.width - ICON_MARGIN.x);
        const y = clamp(point.y, ICON_MARGIN.y, DESKTOP.height - ICON_MARGIN.y);
        update.positions = { ...get().positions, [entryId]: { x, y } };
      }
      set(update);
    },

    // An icon's center on the desktop.
    positionOf: (entryId) =>
      get().positions[entryId] ?? entries[entryId]?.desktop ?? DESKTOP_CENTER,

    openMenu: (entryId, x, y, inside = false) =>
      set({ menu: { entryId, x, y, inside } }),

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
