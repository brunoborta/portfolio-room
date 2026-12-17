import { beforeEach, describe, expect, it } from "vitest";
import { introSkipped, useIntro } from "./useIntro";

describe("introSkipped", () => {
  it("skips the intro with ?intro=none", () => {
    expect(introSkipped("?intro=none")).toBe(true);
    expect(introSkipped("?season=normal&intro=none")).toBe(true);
  });

  it("plays the intro otherwise", () => {
    expect(introSkipped("")).toBe(false);
    expect(introSkipped("?intro=full")).toBe(false);
  });
});

describe("completeLoading", () => {
  beforeEach(() =>
    useIntro.setState({ loadingCompleted: false, introCompleted: false })
  );

  it("waits for the intro after loading", () => {
    useIntro.getState().completeLoading(false);
    expect(useIntro.getState()).toMatchObject({
      loadingCompleted: true,
      introCompleted: false,
    });
  });

  it("goes straight to the room when the intro is skipped", () => {
    useIntro.getState().completeLoading(true);
    expect(useIntro.getState()).toMatchObject({
      loadingCompleted: true,
      introCompleted: true,
    });
  });
});
