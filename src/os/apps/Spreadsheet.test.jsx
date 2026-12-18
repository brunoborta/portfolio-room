import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PLAYLIST } from "../../eggs/eggs";
import { useEggs } from "../../eggs/eggStore";
import { entries } from "../fileSystem";
import Spreadsheet from "./Spreadsheet";

describe("Spreadsheet (playlist.xls)", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], answers: {} });
  });

  it("lists only the songs of eggs already found", () => {
    useEggs.setState({ found: ["chair", "dark"] });
    render(<Spreadsheet entry={entries.playlist} />);
    expect(screen.getByText("You Spin Me Round")).toBeTruthy();
    expect(screen.getByText("Paint It Black")).toBeTruthy();
    expect(screen.queryByText("Bye Bye Bye")).toBeNull();
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
  });

  it("offers every artist, in alphabetical order", () => {
    useEggs.setState({ found: ["chair"] });
    render(<Spreadsheet entry={entries.playlist} />);
    const options = [...screen.getByRole("combobox").options]
      .map((o) => o.value)
      .filter(Boolean);
    expect(options).toEqual(PLAYLIST.map((e) => e.artist).sort());
  });

  it("keeps the artist picked, without saying if it is right", () => {
    useEggs.setState({ found: ["chair"] });
    render(<Spreadsheet entry={entries.playlist} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Madonna" },
    });
    expect(useEggs.getState().answers).toEqual({ chair: "Madonna" });
    expect(screen.getByRole("combobox").value).toBe("Madonna");
    expect(useEggs.getState().found).toEqual(["chair"]);
  });
});
