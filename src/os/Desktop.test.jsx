import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import Desktop from "./Desktop";
import { useOsStore } from "./osStore";

// jsdom has no PointerEvent nor hit testing.
globalThis.PointerEvent ??= class PointerEvent extends MouseEvent {};

const openIds = () => useOsStore.getState().windows.map((w) => w.entryId);

beforeEach(() => useOsStore.setState(useOsStore.getInitialState(), true));
afterEach(cleanup);

describe("Desktop", () => {
  it("selects an icon on the first click", () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole("button", { name: /todo\.txt/ }));
    expect(useOsStore.getState().selectedId).toBe("todo");
    expect(openIds()).toEqual([]);
  });

  it("opens a selected icon on the next click, for touch screens", () => {
    render(<Desktop />);
    const icon = screen.getByRole("button", { name: /todo\.txt/ });
    fireEvent.click(icon);
    fireEvent.click(icon);
    expect(openIds()).toEqual(["todo"]);
  });

  it("opens on double click", () => {
    render(<Desktop />);
    fireEvent.doubleClick(screen.getByRole("button", { name: /snake\.exe/ }));
    expect(openIds()).toEqual(["snake"]);
  });

  it("clears the selection when the empty desktop is clicked", () => {
    const { container } = render(<Desktop />);
    fireEvent.click(screen.getByRole("button", { name: /todo\.txt/ }));
    fireEvent.click(container.firstChild);
    expect(useOsStore.getState().selectedId).toBeNull();
  });
});

describe("Desktop: deleting", () => {
  const icon = (name) => screen.getByRole("button", { name: new RegExp(name) });

  it("moves the selected icon to the trash with the Delete key", () => {
    render(<Desktop />);
    fireEvent.click(icon("todo.txt"));
    fireEvent.keyDown(icon("todo.txt"), { key: "Delete" });
    expect(screen.queryByRole("button", { name: /todo\.txt/ })).toBeNull();
  });

  it("offers Delete on right click", () => {
    render(<Desktop />);
    fireEvent.contextMenu(icon("todo.txt"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(useOsStore.getState().trashed).toEqual(["todo"]);
  });

  // The trash is a folder like any other, except nothing is deleted there.
  it("shows the trash as a folder, where files open but can't be deleted", () => {
    useOsStore.getState().trash("todo");
    useOsStore.getState().open("trash");
    render(<Desktop />);
    const file = screen.getByRole("button", { name: /^todo\.txt/ });
    fireEvent.contextMenu(file);
    expect(screen.queryByRole("menuitem", { name: "Delete" })).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Open" }));
    expect(openIds()).toContain("todo");
  });

  it("puts a file back from its menu in the trash", () => {
    useOsStore.getState().trash("todo");
    useOsStore.getState().open("trash");
    render(<Desktop />);
    fireEvent.contextMenu(screen.getByRole("button", { name: /^todo\.txt/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Restore" }));
    expect(useOsStore.getState().trashed).toEqual([]);
  });
});

// On a phone there is no right click: holding a finger on a file opens its
// menu, as phones do.
describe("Desktop: holding a file on a touch screen", () => {
  const icon = () => screen.getByRole("button", { name: /todo\.txt/ });
  const press = (type = "touch") =>
    fireEvent.pointerDown(icon(), {
      pointerType: type,
      button: 0,
      clientX: 100,
      clientY: 100,
    });
  const menu = () => screen.queryByRole("menu");

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens its menu", () => {
    render(<Desktop />);
    press();
    act(() => vi.advanceTimersByTime(600));
    expect(menu()).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
  });

  it("neither selects nor opens it when the finger lifts", () => {
    render(<Desktop />);
    press();
    act(() => vi.advanceTimersByTime(600));
    fireEvent.pointerUp(window, { pointerType: "touch" });
    fireEvent.click(icon());
    expect(useOsStore.getState().selectedId).toBeNull();
    expect(openIds()).toEqual([]);
  });

  it("waits for the hold: a tap is still a tap", () => {
    render(<Desktop />);
    press();
    act(() => vi.advanceTimersByTime(200));
    fireEvent.pointerUp(window, { pointerType: "touch" });
    act(() => vi.advanceTimersByTime(600));
    expect(menu()).toBeNull();
  });

  it("lets a moving finger drag the file instead", () => {
    render(<Desktop />);
    press();
    fireEvent.pointerMove(window, {
      pointerType: "touch",
      clientX: 130,
      clientY: 100,
    });
    act(() => vi.advanceTimersByTime(600));
    expect(menu()).toBeNull();
  });

  it("leaves the mouse to its right click", () => {
    render(<Desktop />);
    press("mouse");
    act(() => vi.advanceTimersByTime(600));
    expect(menu()).toBeNull();
  });
});

describe("Desktop: text files", () => {
  it("can be written in", () => {
    useOsStore.getState().open("todo");
    render(<Desktop />);
    const editor = screen.getByRole("textbox", { name: "todo.txt" });
    fireEvent.change(editor, { target: { value: "hello" } });
    expect(useOsStore.getState().textOf("todo")).toBe("hello");
  });
});

describe("Desktop: dragging", () => {
  const icon = (name) => screen.getByRole("button", { name: new RegExp(name) });
  const dragTo = (element, target, to) => {
    document.elementFromPoint = () => target;
    fireEvent.pointerDown(element, { clientX: 100, clientY: 100, button: 0 });
    fireEvent.pointerMove(window, to);
    fireEvent.pointerUp(window, to);
  };
  afterEach(() => delete document.elementFromPoint);

  it("moves an icon to where it is dropped", () => {
    const { container } = render(<Desktop />);
    const desktop = container.querySelector("[data-desktop]");
    dragTo(icon("todo.txt"), desktop, { clientX: 300, clientY: 200 });
    expect(useOsStore.getState().positions.todo).toEqual({ x: 300, y: 200 });
  });

  it("deletes an icon dropped on the trash", () => {
    render(<Desktop />);
    dragTo(icon("todo.txt"), icon("Trash"), { clientX: 900, clientY: 430 });
    expect(useOsStore.getState().trashed).toEqual(["todo"]);
  });

  it("doesn't open the icon on the click that ends a drag", async () => {
    const { container } = render(<Desktop />);
    const desktop = container.querySelector("[data-desktop]");
    const todo = icon("todo.txt");
    fireEvent.click(todo);
    dragTo(todo, desktop, { clientX: 300, clientY: 200 });
    fireEvent.click(todo);
    expect(openIds()).toEqual([]);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});

describe("Desktop: folders take files", () => {
  const icon = (name) => screen.getByRole("button", { name: new RegExp(name) });
  afterEach(() => delete document.elementFromPoint);

  it("moves an icon dropped on a folder inside it", async () => {
    render(<Desktop />);
    document.elementFromPoint = () => icon("Projects");
    fireEvent.pointerDown(icon("todo.txt"), {
      clientX: 0,
      clientY: 0,
      button: 0,
    });
    fireEvent.pointerMove(window, { clientX: 400, clientY: 200 });
    fireEvent.pointerUp(window, { clientX: 400, clientY: 200 });
    expect(screen.queryByRole("button", { name: /todo\.txt/ })).toBeNull();
    useOsStore.getState().open("projects");
    expect(
      await screen.findByRole("button", { name: /todo\.txt/ })
    ).toBeTruthy();
  });
});

describe("Desktop: where a dragged file would land", () => {
  const icon = (name) =>
    screen.getByRole("button", { name: new RegExp(`^${name}`) });
  const lit = (element) => element.dataset.dropHere === "true";
  const dragTodoOver = (element) => {
    document.elementFromPoint = () => element;
    fireEvent.pointerDown(icon("todo.txt"), {
      clientX: 0,
      clientY: 0,
      button: 0,
    });
    fireEvent.pointerMove(window, { clientX: 400, clientY: 200 });
  };
  afterEach(() => fireEvent.pointerUp(window, { clientX: 0, clientY: 0 }));

  it("lights the folder under the pointer, as a selection", () => {
    render(<Desktop />);
    dragTodoOver(icon("Projects"));
    expect(lit(icon("Projects"))).toBe(true);
    expect(lit(icon("Documents"))).toBe(false);
  });

  it("lights the trash", () => {
    render(<Desktop />);
    dragTodoOver(icon("Trash"));
    expect(lit(icon("Trash"))).toBe(true);
  });

  it("lights an open folder's window", async () => {
    render(<Desktop />);
    act(() => useOsStore.getState().open("documents"));
    const documents = await screen.findByRole("dialog", { name: "Documents" });
    dragTodoOver(documents);
    expect(lit(documents)).toBe(true);
  });

  it("lights nothing that wouldn't take it", () => {
    render(<Desktop />);
    dragTodoOver(icon("about-me.txt"));
    expect(document.querySelector("[data-drop-here=true]")).toBeNull();
  });

  it("goes out when the file is dropped", () => {
    render(<Desktop />);
    dragTodoOver(icon("Documents"));
    fireEvent.pointerUp(window, { clientX: 400, clientY: 200 });
    expect(document.querySelector("[data-drop-here=true]")).toBeNull();
  });
});

describe("Desktop: the achievements counter", () => {
  // Part of the wallpaper: icons and windows go over it, drawn after it.
  it("lies under the icons and the windows", () => {
    render(<Desktop />);
    act(() => useOsStore.getState().open("todo"));
    const counter = screen.getByTestId("egg-counter-monitor");
    const before = (other) =>
      Boolean(
        counter.compareDocumentPosition(other) &
        Node.DOCUMENT_POSITION_FOLLOWING
      );
    expect(before(screen.getByRole("button", { name: /^Photos/ }))).toBe(true);
    expect(before(screen.getByRole("dialog", { name: "todo.txt" }))).toBe(true);
  });
});

describe("Desktop: hidden files", () => {
  const photosMenu = () => {
    fireEvent.contextMenu(screen.getByRole("button", { name: /^Photos$/ }));
    return screen.getByRole("menuitemcheckbox", { name: "Show hidden files" });
  };

  it("hides them until a folder's menu shows them", async () => {
    render(<Desktop />);
    useOsStore.getState().open("photos");
    expect(await screen.findByRole("button", { name: /me\.jpg/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^movies$/ })).toBeNull();

    const toggle = photosMenu();
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: /^movies$/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /enigma/ })).toBeTruthy();

    expect(photosMenu().getAttribute("aria-checked")).toBe("true");
  });

  // Drawn in pixels: phones turn the ballot box characters into emoji.
  it("draws the switch's box in pixels, not with a character", () => {
    render(<Desktop />);
    const toggle = photosMenu();
    expect(toggle.textContent).toBe("Show hidden files");
    expect(toggle.querySelector("svg").dataset.checked).toBe("false");
  });

  // The open folder's empty space: its list of files.
  const inside = () => screen.getByRole("list");

  it("offers them on a right click inside an open folder", async () => {
    render(<Desktop />);
    act(() => useOsStore.getState().open("documents"));
    await screen.findByRole("button", { name: /passwords\.txt/ });
    expect(screen.queryByRole("button", { name: /poem\.txt/ })).toBeNull();

    fireEvent.contextMenu(inside());
    expect(screen.queryByRole("menuitem")).toBeNull();
    fireEvent.click(
      screen.getByRole("menuitemcheckbox", { name: "Show hidden files" })
    );
    expect(screen.getByRole("button", { name: /poem\.txt/ })).toBeTruthy();
  });

  it("keeps a file's own menu for a right click on the file", async () => {
    render(<Desktop />);
    act(() => useOsStore.getState().open("documents"));
    fireEvent.contextMenu(
      await screen.findByRole("button", { name: /passwords\.txt/ })
    );
    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
  });

  it("offers nothing inside the trash", () => {
    render(<Desktop />);
    act(() => useOsStore.getState().open("trash"));
    fireEvent.contextMenu(inside());
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("offers nothing on the empty desktop", () => {
    const { container } = render(<Desktop />);
    fireEvent.contextMenu(container.firstChild);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  describe("on a touch screen", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());
    const hold = (element) => {
      fireEvent.pointerDown(element, {
        pointerType: "touch",
        button: 0,
        clientX: 100,
        clientY: 100,
      });
      act(() => vi.advanceTimersByTime(600));
    };

    it("offers them to a finger held inside an open folder", () => {
      render(<Desktop />);
      act(() => useOsStore.getState().open("documents"));
      hold(inside());
      expect(
        screen.getByRole("menuitemcheckbox", { name: "Show hidden files" })
      ).toBeTruthy();
      expect(screen.queryByRole("menuitem")).toBeNull();
    });

    it("still gives a held file its own menu", () => {
      render(<Desktop />);
      act(() => useOsStore.getState().open("documents"));
      hold(screen.getByRole("button", { name: /passwords\.txt/ }));
      expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
    });
  });

  it("offers the checkbox on folders only", () => {
    render(<Desktop />);
    fireEvent.contextMenu(screen.getByRole("button", { name: /todo\.txt/ }));
    expect(screen.queryByRole("menuitemcheckbox")).toBeNull();
  });
});
