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
