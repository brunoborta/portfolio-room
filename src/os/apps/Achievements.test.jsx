import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useEggs } from "../../eggs/eggStore";
import { useOsStore } from "../osStore";
import Achievements from "./Achievements";

const empty = {
  found: [],
  queue: [],
  chapters: [],
  projects: [],
  answers: {},
  movieAnswers: {},
};

describe("Achievements (achievements.exe)", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState(empty);
  });

  it("lists only the achievements found, in the order they were found", () => {
    useEggs.setState({ found: ["dark", "chair"] });
    render(<Achievements />);
    const names = screen.getAllByRole("heading", { level: 3 });
    expect(names.map((n) => n.textContent)).toEqual([
      "Paint It Black",
      "You Spin Me Round",
    ]);
    expect(screen.queryByText("Smoke on the Water")).toBeNull();
  });

  it("says what each one took and how rare it is", () => {
    useEggs.setState({ found: ["king"] });
    render(<Achievements />);
    expect(screen.getByText("Found könig.jpg hidden in Photos.")).toBeTruthy();
    expect(screen.getByText("Epic")).toBeTruthy();
  });

  // The artist is playlist.xls's riddle: shown once it's been matched there.
  it("shows the artist only once it is matched in playlist.xls", () => {
    useEggs.setState({
      found: ["chair", "dark"],
      answers: { chair: "Dead or Alive", dark: "Nirvana" },
    });
    render(<Achievements />);
    expect(screen.getByText("Dead or Alive")).toBeTruthy();
    expect(screen.queryByText("The Rolling Stones")).toBeNull();
    expect(screen.queryByText("Nirvana")).toBeNull();
    expect(screen.getAllByText("???")).toHaveLength(1);
  });

  it("shows how many are left to find", () => {
    useEggs.setState({ found: ["chair", "dark"] });
    render(<Achievements />);
    expect(screen.getByText("2 of 23 found, 21 to go")).toBeTruthy();
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("2");
    expect(bar.getAttribute("aria-valuemax")).toBe("23");
  });

  it("says so when there's none yet", () => {
    render(<Achievements />);
    expect(screen.getByText(/none yet/i)).toBeTruthy();
  });

  it("resets them all, once it's confirmed", () => {
    useEggs.setState({
      found: ["chair", "duck"],
      answers: { chair: "Dead or Alive" },
    });
    useOsStore.getState().trash("todo");
    render(<Achievements />);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect(useEggs.getState().found).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(useEggs.getState().found).toEqual([]);
    expect(useEggs.getState().answers).toEqual({});
    expect(useOsStore.getState().trashed).toEqual([]);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("keeps them when the reset is called off", () => {
    useEggs.setState({ found: ["chair"] });
    render(<Achievements />);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(useEggs.getState().found).toEqual(["chair"]);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});
