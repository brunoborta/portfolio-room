import { beforeEach, describe, expect, it } from "vitest";
import { useOsStore } from "../os/osStore";
import { useEggs } from "./eggStore";
import { resetEggs } from "./resetEggs";

beforeEach(() => {
  localStorage.clear();
  useOsStore.setState(useOsStore.getInitialState(), true);
});

describe("resetEggs", () => {
  it("forgets every achievement and every step towards one", () => {
    useEggs.setState({ found: ["chair"], answers: { chair: "Dead or Alive" } });
    resetEggs();
    expect(useEggs.getState().found).toEqual([]);
    expect(useEggs.getState().answers).toEqual({});
  });

  // Bye Bye Bye and I Still Haven't Found... are found by what they leave
  // behind in BortaOS: a reset undoes it, so they can be found again.
  it("puts the deleted files back and hides the hidden ones again", () => {
    const os = useOsStore.getState();
    os.trash("todo");
    os.setShowHidden(true);
    resetEggs();
    expect(useOsStore.getState().trashed).toEqual([]);
    expect(useOsStore.getState().showHidden).toBe(false);
    expect(useOsStore.getState().childrenOf("desktop")).toContain("todo");
  });
});
