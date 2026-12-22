import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useOsStore, visibleEntries } from "./osStore";
import { DESKTOP, desktopIds, entries } from "./fileSystem";

const state = () => useOsStore.getState();
const topZ = () => Math.max(...state().windows.map((w) => w.z));

beforeEach(() => useOsStore.setState(useOsStore.getInitialState(), true));

describe("projects", () => {
  const names = (folderId) =>
    entries[folderId].children.map((id) => entries[id].name);

  it("holds one folder per project", () => {
    expect(names("projects")).toEqual([
      "Dragoncraft",
      "Cursegram",
      "CV Tailor",
      "borta.eu",
    ]);
  });

  it("gives every project a readme and a system.nfo", () => {
    for (const id of entries.projects.children) {
      expect(names(id)).toContain("readme.txt");
      expect(names(id)).toContain("system.nfo");
    }
  });

  it("runs Dragoncraft from its folder", () => {
    const exe = entries["project-1"].children
      .map((id) => entries[id])
      .find((e) => e.name === "Dragoncraft.exe");
    expect(exe.app).toBe("dragoncraft");
  });

  it("has the desktop's copy of Dragoncraft as a favorite", () => {
    expect(entries.dragoncraft.name).toBe("my-fav-game.exe");
    expect(entries.dragoncraft.app).toBe("dragoncraft");
  });

  it("has borta.exe, which only shows an error", () => {
    const exe = entries["project-4-exe"];
    expect(exe.name).toBe("borta.exe");
    expect(exe.app).toBe("error");
    expect(exe.message).toMatch(/already running/);
  });

  it("links borta.eu to its source only: the site is where you are", () => {
    const links = entries["project-4"].children
      .map((id) => entries[id])
      .filter((e) => e.type === "url");
    expect(links.map((e) => [e.name, e.url])).toEqual([
      ["source.url", "https://github.com/brunoborta/portfolio-room"],
    ]);
  });

  // Its repository is private: the live game only.
  it("tells about Dragoncraft and links the live game", () => {
    const files = entries["project-1"].children.map((id) => entries[id]);
    const content = (name) => files.find((f) => f.name === name).content;
    expect(content("readme.txt").startsWith("Dragoncraft Versus")).toBe(true);
    expect(content("readme.txt")).toContain("Flamecraft Duals");
    expect(content("system.nfo")).toContain("--[ CHALLENGES ]");
    const links = files.filter((f) => f.type === "url");
    expect(links.map((e) => [e.name, e.url])).toEqual([
      ["website.url", "https://dragoncraft.pages.dev/"],
    ]);
  });

  it("shows Dragoncraft in its screenshots folder", () => {
    const shots = entries["project-1-screenshots"].children.map(
      (id) => entries[id]
    );
    expect(shots.map((s) => s.name)).toEqual([
      "title.jpg",
      "menu.jpg",
      "game.jpg",
    ]);
    expect(shots[0].src).toMatch(/media\/projects\/project-1\/title\.jpg$/);
  });

  it("shows borta.eu in its screenshots folder", () => {
    const shots = entries["project-4-screenshots"].children.map(
      (id) => entries[id].name
    );
    expect(shots).toEqual(["room.jpg", "cristo.jpg", "borta-exe.jpg"]);
  });

  // Sharper than the photos, so the game can be read; the photos stay
  // as they are.
  it("draws projects' screenshots with more pixels than the photos", () => {
    expect(entries["project-1-shot-1"].pixels).toEqual({
      side: 240,
      shades: 16,
    });
    expect(entries["photo-1"].pixels).toBeUndefined();
  });
});

describe("a .url file", () => {
  afterEach(() => vi.restoreAllMocks());

  it("opens its page in a new tab, and no window", () => {
    const tab = vi.spyOn(window, "open").mockReturnValue(null);
    const link = Object.values(entries).find((e) => e.type === "url");
    state().open(link.id);
    expect(tab).toHaveBeenCalledWith(link.url, "_blank", "noopener,noreferrer");
    expect(state().windows).toEqual([]);
  });
});

describe("file system", () => {
  it("puts contact-me.exe in the middle of the desktop", () => {
    const contact = entries["contact-me"];
    expect(contact.app).toBe("contact");
    expect(desktopIds).toContain("contact-me");
    expect(contact.desktop.x).toBeCloseTo(DESKTOP.width / 2, -1);
    expect(contact.desktop.y).toBeCloseTo(DESKTOP.height / 2, -1);
  });

  it("has every file the desk OS promises", () => {
    for (const id of [
      "photos",
      "snake",
      "dragoncraft",
      "contact-me",
      "documents",
      "achievements",
    ]) {
      expect(desktopIds).toContain(id);
    }
    const names = Object.values(entries).map((e) => e.name);
    for (const name of ["about-me.txt", "tea-not-coffee.txt", "todo.txt"]) {
      expect(names).toContain(name);
    }
    const shown = entries.photos.children.filter((id) => !entries[id].hidden);
    expect(shown).toHaveLength(1);
  });

  it("keeps the poem, hidden, in Documents", () => {
    expect(entries.poem.hidden).toBe(true);
    expect(entries.documents.children).toContain("poem");
    expect(entries.photos.children).not.toContain("poem");
  });

  it("hides a movies folder in Photos, with a torrent.txt that is no torrent", () => {
    const movies = entries.movies;
    expect(movies).toMatchObject({
      name: "movies",
      type: "folder",
      hidden: true,
    });
    expect(entries.photos.children).toContain("movies");
    const torrent = movies.children
      .map((id) => entries[id])
      .find((e) => e.name === "torrent.txt");
    expect(torrent.content).toMatch(/you freak/i);
  });

  it("puts each movie clue, and watchlist.xls, in the movies folder", () => {
    const names = entries.movies.children.map((id) => entries[id].name);
    expect(names).toEqual([
      "torrent.txt",
      "watchlist.xls",
      "scratch.jpg",
      "oh-hi-mark.jpg",
      "singing-in-the-rain.jpg",
      "rosebud.jpg",
      "28-06-42-12.jpg",
      "zed-is-dead.jpg",
      "not-my-tempo.jpg",
      "life.jpg",
      "tied-the-room.jpg",
      "the-list.jpg",
    ]);
    expect(entries["movie-scratch"].src).toMatch(
      /\/media\/movies\/scratch\.jpg$/
    );
    expect(entries.watchlist).toMatchObject({
      app: "spreadsheet",
      sheet: "movies",
    });
  });

  it("tells about Bruno in about-me.txt, könig.jpg included", () => {
    const text = entries["about-me"].content;
    expect(text.startsWith("Things you should know about me")).toBe(true);
    expect(text).toContain('Puts the umlauts on "könig" correctly.');
  });

  it("hides the crowned picture in Photos", () => {
    expect(entries.koenig.hidden).toBe(true);
    expect(state().childrenOf("photos")).toContain("koenig");
  });

  it("only references entries that exist", () => {
    const ids = [
      ...desktopIds,
      ...Object.values(entries).flatMap((e) => e.children ?? []),
    ];
    for (const id of ids) expect(entries[id]).toBeDefined();
  });
});

describe("useOsStore", () => {
  it("focuses the existing window instead of opening a duplicate", () => {
    state().open("snake");
    state().open("todo");
    state().open("snake");
    const snakes = state().windows.filter((w) => w.entryId === "snake");
    expect(snakes).toHaveLength(1);
    expect(snakes[0].z).toBe(topZ());
  });

  it("raises a window above all others on focus", () => {
    state().open("snake");
    state().open("todo");
    state().open("dragoncraft");
    const first = state().windows[0];
    state().focus(first.id);
    const raised = state().windows.find((w) => w.id === first.id);
    expect(raised.z).toBe(topZ());
    expect(state().windows.filter((w) => w.z === raised.z)).toHaveLength(1);
  });

  it("closes only the given window", () => {
    state().open("snake");
    state().open("todo");
    const [snake, todo] = state().windows;
    state().close(snake.id);
    expect(state().windows).toEqual([todo]);
  });

  it("keeps a moved window fully inside the desktop", () => {
    state().open("snake");
    const { id, w, h } = state().windows[0];
    state().moveWindow(id, -500, 9999);
    let moved = state().windows[0];
    expect(moved.x).toBe(0);
    expect(moved.y).toBe(DESKTOP.height - h);
    state().moveWindow(id, 9999, -500);
    moved = state().windows[0];
    expect(moved.x).toBe(DESKTOP.width - w);
    expect(moved.y).toBe(0);
  });

  it("cascades new windows 24 px from the last one", () => {
    state().open("todo");
    state().open("about-me");
    const [a, b] = state().windows;
    expect(b.x - a.x).toBe(24);
    expect(b.y - a.y).toBe(24);
  });

  // Away from the bottom-left corner, where the achievements counter peeks.
  it("opens the first window in the middle of the desktop", () => {
    state().open("todo");
    const [win] = state().windows;
    expect(win.x).toBe(Math.round((DESKTOP.width - win.w) / 2));
    expect(win.y).toBe(Math.round((DESKTOP.height - win.h) / 2));
  });

  it("opens a window that fits the desktop", () => {
    for (const id of desktopIds) state().open(id);
    for (const win of state().windows) {
      expect(win.x).toBeGreaterThanOrEqual(0);
      expect(win.y).toBeGreaterThanOrEqual(0);
      expect(win.x + win.w).toBeLessThanOrEqual(DESKTOP.width);
      expect(win.y + win.h).toBeLessThanOrEqual(DESKTOP.height);
    }
  });

  // An icon is 160 px wide: 80 on each side of its center.
  it.each(["dragoncraft", "project-1-exe"])(
    "opens %s between contact-me.exe and the icons on the right",
    (id) => {
      state().open("todo");
      state().open(id);
      const win = state().windows.at(-1);
      expect(win.x).toBeGreaterThanOrEqual(
        entries["contact-me"].desktop.x + 80
      );
      expect(win.x + win.w).toBeLessThanOrEqual(
        entries.dragoncraft.desktop.x - 80
      );
      expect(win.y).toBe(0);
      expect(win.h).toBe(DESKTOP.height);
    }
  );

  it("still cascades borta.exe's error", () => {
    state().open("todo");
    state().open("project-4-exe");
    const [a, b] = state().windows;
    expect(b.x - a.x).toBe(24);
  });

  it("selects an entry", () => {
    state().select("photos");
    expect(state().selectedId).toBe("photos");
  });
});

describe("accepts: what a dragged file can be dropped on", () => {
  const accepts = (id, target) => state().accepts(id, target);

  it("takes it into a folder or the trash", () => {
    expect(accepts("todo", "folder:projects")).toBe(true);
    expect(accepts("todo", "trash")).toBe(true);
  });

  it("not into the folder it is already in", () => {
    expect(accepts("passwords", "folder:documents")).toBe(false);
  });

  it("never puts a folder in itself, nor in what it holds", () => {
    expect(accepts("projects", "folder:projects")).toBe(false);
    expect(accepts("projects", "folder:project-1")).toBe(false);
  });

  it("keeps the trash out of folders, and the trash out of the trash", () => {
    expect(accepts("trash", "folder:projects")).toBe(false);
    expect(accepts("trash", "trash")).toBe(false);
  });

  it("not what is already in the trash, but its old folder takes it back", () => {
    state().trash("passwords");
    expect(accepts("passwords", "trash")).toBe(false);
    expect(accepts("passwords", "folder:documents")).toBe(true);
  });

  it("nothing else: the desktop, other windows, or nowhere", () => {
    expect(accepts("todo", "desktop")).toBe(false);
    expect(accepts("todo", "window")).toBe(false);
    expect(accepts("todo", null)).toBe(false);
  });
});

describe("visibleEntries", () => {
  const ids = ["a", "b"];
  const lookup = { a: { id: "a" }, b: { id: "b", hidden: true } };

  it("drops hidden entries", () => {
    expect(visibleEntries(ids, false, lookup).map((e) => e.id)).toEqual(["a"]);
  });

  it("keeps hidden entries when showHidden is on", () => {
    expect(visibleEntries(ids, true, lookup).map((e) => e.id)).toEqual([
      "a",
      "b",
    ]);
  });
});

describe("the trash", () => {
  const onDesktop = () =>
    visibleEntries(desktopIds, false, entries, new Set(state().trashed)).map(
      (e) => e.id
    );

  it("is on the desktop, next to a Projects folder", () => {
    expect(desktopIds).toContain("trash");
    expect(entries.trash.name).toBe("Trash");
    expect(desktopIds).toContain("projects");
    expect(entries.projects.children.length).toBeGreaterThan(0);
  });

  it("takes a deleted file off the desktop and closes its window", () => {
    state().open("todo");
    state().trash("todo");
    expect(onDesktop()).not.toContain("todo");
    expect(state().trashed).toEqual(["todo"]);
    expect(state().windows).toHaveLength(0);
  });

  it("can't be thrown in itself", () => {
    state().trash("trash");
    expect(state().trashed).toEqual([]);
  });

  it("takes a deleted file out of its folder", () => {
    state().trash("photo-1");
    const inFolder = visibleEntries(
      entries.photos.children,
      false,
      entries,
      new Set(state().trashed)
    ).map((e) => e.id);
    expect(inFolder).not.toContain("photo-1");
  });

  it("puts a restored file back where it was", () => {
    state().trash("todo");
    state().restore("todo");
    expect(onDesktop()).toContain("todo");
    expect(state().trashed).toEqual([]);
  });

  it("keeps what is in it: nothing is deleted from the trash", () => {
    state().trash("todo");
    state().trash("todo");
    expect(state().trashed).toEqual(["todo"]);
  });
});

describe("text files", () => {
  it("keep what the visitor writes in them", () => {
    expect(state().textOf("todo")).toBe(entries.todo.content);
    state().write("todo", "[x] touch grass");
    expect(state().textOf("todo")).toBe("[x] touch grass");
  });
});

describe("dragging files", () => {
  it("puts a desktop icon where it is dropped, kept on the desktop", () => {
    state().dropOn("todo", "desktop", { x: 300, y: 200 });
    expect(state().positions.todo).toEqual({ x: 300, y: 200 });
    state().dropOn("todo", "desktop", { x: -50, y: 9999 });
    const { x, y } = state().positions.todo;
    expect(x).toBeGreaterThan(0);
    expect(y).toBeLessThan(DESKTOP.height);
  });

  it("deletes what is dropped on the trash", () => {
    state().dropOn("photo-1", "trash", { x: 0, y: 0 });
    expect(state().trashed).toEqual(["photo-1"]);
  });

  it("restores what is dragged out of the trash onto the desktop", () => {
    state().trash("todo");
    state().dropOn("todo", "desktop", { x: 300, y: 200 });
    expect(state().trashed).toEqual([]);
    expect(state().positions.todo).toEqual({ x: 300, y: 200 });
  });

  it("takes a folder's file out onto the desktop", () => {
    state().dropOn("photo-1", "desktop", { x: 300, y: 200 });
    expect(state().locationOf("photo-1")).toBe("desktop");
    expect(state().positions["photo-1"]).toEqual({ x: 300, y: 200 });
    expect(state().childrenOf("photos")).not.toContain("photo-1");
  });

  it("moves a file into the folder it is dropped on", () => {
    state().dropOn("todo", "folder:projects", { x: 0, y: 0 });
    expect(state().locationOf("todo")).toBe("projects");
    expect(state().childrenOf("projects")).toContain("todo");
    expect(state().childrenOf("desktop")).not.toContain("todo");
  });

  it("moves folders into folders, but never into themselves", () => {
    state().dropOn("photos", "folder:projects", { x: 0, y: 0 });
    expect(state().locationOf("photos")).toBe("projects");
    state().dropOn("projects", "folder:photos", { x: 0, y: 0 });
    expect(state().locationOf("projects")).toBe("desktop");
    state().dropOn("photos", "folder:photos", { x: 0, y: 0 });
    expect(state().locationOf("photos")).toBe("projects");
  });

  it("keeps the trash on the desktop", () => {
    state().dropOn("trash", "folder:photos", { x: 0, y: 0 });
    expect(state().locationOf("trash")).toBe("desktop");
  });

  it("restores a file into the folder it is dragged to from the trash", () => {
    state().trash("todo");
    state().dropOn("todo", "folder:photos", { x: 0, y: 0 });
    expect(state().trashed).toEqual([]);
    expect(state().childrenOf("photos")).toContain("todo");
  });

  it("closes what was inside a deleted folder, wherever it moved", () => {
    state().dropOn("todo", "folder:projects", { x: 0, y: 0 });
    state().open("todo");
    state().trash("projects");
    expect(state().windows).toHaveLength(0);
  });

  it("does nothing when dropped on another window", () => {
    state().dropOn("todo", "window", { x: 300, y: 200 });
    expect(state().positions.todo).toBeUndefined();
    expect(state().trashed).toEqual([]);
  });
});
