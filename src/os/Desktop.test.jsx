import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Desktop from "./Desktop";
import { useOsStore } from "./osStore";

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

describe("Desktop: text files", () => {
  it("can be written in", () => {
    useOsStore.getState().open("todo");
    render(<Desktop />);
    const editor = screen.getByRole("textbox", { name: "todo.txt" });
    fireEvent.change(editor, { target: { value: "hello" } });
    expect(useOsStore.getState().textOf("todo")).toBe("hello");
  });
});
