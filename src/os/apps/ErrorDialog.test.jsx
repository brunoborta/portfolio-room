import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { entries } from "../fileSystem";
import { useOsStore } from "../osStore";
import ErrorDialog from "./ErrorDialog";

beforeEach(() => useOsStore.setState(useOsStore.getInitialState(), true));
afterEach(cleanup);

describe("ErrorDialog", () => {
  const exe = entries["project-4-exe"];

  it("says what went wrong", () => {
    render(<ErrorDialog entry={exe} />);
    expect(screen.getByRole("alert").textContent).toContain(exe.message);
  });

  it("closes its window on OK", () => {
    useOsStore.getState().open(exe.id);
    render(<ErrorDialog entry={exe} />);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(useOsStore.getState().windows).toEqual([]);
  });
});
