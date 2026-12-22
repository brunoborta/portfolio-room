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
    expect(screen.getByText("Black or White")).toBeTruthy();
    expect(screen.queryByText("Bye Bye Bye")).toBeNull();
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
  });

  // Like achievements.exe: a song just found comes last.
  it("lists the songs in the order they were found", () => {
    useEggs.setState({ found: ["dark", "duck", "chair"] });
    render(<Spreadsheet entry={entries.playlist} />);
    const songs = screen
      .getAllByRole("row")
      .slice(2)
      .map((row) => row.querySelector("td").textContent);
    expect(songs).toEqual([
      "Black or White",
      "Duck and Run",
      "You Spin Me Round",
    ]);
  });

  it("offers every artist, in alphabetical order", () => {
    useEggs.setState({ found: ["chair"] });
    render(<Spreadsheet entry={entries.playlist} />);
    const options = [...screen.getByRole("combobox").options]
      .map((o) => o.value)
      .filter(Boolean);
    expect(options).toEqual(PLAYLIST.map((e) => e.artist).sort());
  });

  // Out of every achievement, not just the songs listed so far; the last
  // one, found by getting them all, counts too.
  it("counts the artists picked right, out of every achievement", () => {
    useEggs.setState({ found: ["chair", "dark"] });
    render(<Spreadsheet entry={entries.playlist} />);
    expect(screen.getByText("Right: 0/23")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Artist of You Spin Me Round"), {
      target: { value: "Dead or Alive" },
    });
    expect(screen.getByText("Right: 1/23")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Artist of Black or White"), {
      target: { value: "Europe" },
    });
    expect(screen.getByText("Right: 1/23")).toBeTruthy();
  });

  it("ends at 23/23, the last achievement included", () => {
    useEggs.setState({ found: PLAYLIST.map((egg) => egg.id) });
    render(<Spreadsheet entry={entries.playlist} />);
    PLAYLIST.forEach((egg) =>
      fireEvent.change(screen.getByLabelText(`Artist of ${egg.song}`), {
        target: { value: egg.artist },
      })
    );
    expect(useEggs.getState().found).toContain("playlist");
    expect(screen.getByText("Right: 23/23")).toBeTruthy();
  });

  // Its own song comes last, once it is found, already answered: Europe,
  // which no other song is by, so the dropdowns don't offer it.
  it("adds The Final Countdown, filled in, once every artist is right", () => {
    useEggs.setState({ found: PLAYLIST.map((egg) => egg.id) });
    render(<Spreadsheet entry={entries.playlist} />);
    expect(screen.queryByText("The Final Countdown")).toBeNull();
    PLAYLIST.forEach((egg) =>
      fireEvent.change(screen.getByLabelText(`Artist of ${egg.song}`), {
        target: { value: egg.artist },
      })
    );
    const rows = screen.getAllByRole("row");
    expect(rows.at(-1).textContent).toContain("The Final Countdown");
    const last = screen.getByLabelText("Artist of The Final Countdown");
    expect(last.value).toBe("Europe");
    expect(last.disabled).toBe(true);
  });

  it("keeps the artist picked, without saying if it is right", () => {
    useEggs.setState({ found: ["chair"] });
    render(<Spreadsheet entry={entries.playlist} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Nirvana" },
    });
    expect(useEggs.getState().answers).toEqual({ chair: "Nirvana" });
    expect(screen.getByRole("combobox").value).toBe("Nirvana");
    expect(useEggs.getState().found).toEqual(["chair"]);
  });
});

describe("Spreadsheet (watchlist.xls)", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.clear();
    useEggs.setState({ found: [], queue: [], movieAnswers: {} });
  });

  it("lists every clue from the start, each with a dropdown of movies", () => {
    render(<Spreadsheet entry={entries.watchlist} />);
    expect(screen.getByText("scratch")).toBeTruthy();
    expect(screen.getByText("oh-hi-mark")).toBeTruthy();
    const options = [...screen.getByLabelText("Movie of scratch").options]
      .map((o) => o.value)
      .filter(Boolean);
    expect(options).toEqual([
      "A Clockwork Orange",
      "Atomic Blonde",
      "Citizen Kane",
      "Donnie Darko",
      "Forrest Gump",
      "Monty Python and the Holy Grail",
      "Pulp Fiction",
      "The Big Lebowski",
      "The Room",
      "Whiplash",
    ]);
  });

  // A status bar under the sheet counts the right picks, not which ones.
  it("counts the movies picked right", () => {
    render(<Spreadsheet entry={entries.watchlist} />);
    expect(screen.getByText("Right: 0/10")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Movie of scratch"), {
      target: { value: "Monty Python and the Holy Grail" },
    });
    expect(screen.getByText("Right: 1/10")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Movie of oh-hi-mark"), {
      target: { value: "The Big Lebowski" },
    });
    expect(screen.getByText("Right: 1/10")).toBeTruthy();
  });

  it("keeps the movie picked", () => {
    render(<Spreadsheet entry={entries.watchlist} />);
    fireEvent.change(screen.getByLabelText("Movie of scratch"), {
      target: { value: "Monty Python and the Holy Grail" },
    });
    expect(useEggs.getState().movieAnswers).toEqual({
      scratch: "Monty Python and the Holy Grail",
    });
  });
});
