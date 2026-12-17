import { beforeEach, describe, expect, it } from "vitest";
import { useOsStore, visibleEntries } from "./osStore";
import { DESKTOP, desktopIds, entries } from "./fileSystem";

const state = () => useOsStore.getState();
const topZ = () => Math.max(...state().windows.map((w) => w.z));

beforeEach(() => useOsStore.setState(useOsStore.getInitialState(), true));

describe("file system", () => {
  it("puts contact-me.exe in the middle of the desktop", () => {
    const contact = entries["contact-me"];
    expect(contact.app).toBe("contact");
    expect(desktopIds).toContain("contact-me");
    expect(contact.desktop.x).toBeCloseTo(DESKTOP.width / 2, -1);
    expect(contact.desktop.y).toBeCloseTo(DESKTOP.height / 2, -1);
  });

  it("has every file the desk OS promises", () => {
    for (const id of ["photos", "snake", "dragoncraft", "contact-me"]) {
      expect(desktopIds).toContain(id);
    }
    const names = Object.values(entries).map((e) => e.name);
    for (const name of ["about-me.txt", "tea-not-coffee.txt", "todo.txt"]) {
      expect(names).toContain(name);
    }
    expect(entries.photos.children).toHaveLength(6);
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

  it("opens a window that fits the desktop", () => {
    for (const id of desktopIds) state().open(id);
    for (const win of state().windows) {
      expect(win.x).toBeGreaterThanOrEqual(0);
      expect(win.y).toBeGreaterThanOrEqual(0);
      expect(win.x + win.w).toBeLessThanOrEqual(DESKTOP.width);
      expect(win.y + win.h).toBeLessThanOrEqual(DESKTOP.height);
    }
  });

  it("selects an entry", () => {
    state().select("photos");
    expect(state().selectedId).toBe("photos");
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
