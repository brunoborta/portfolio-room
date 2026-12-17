import { describe, expect, it } from "vitest";
import { partialBakeError } from "./bakeArgs.mjs";

describe("partialBakeError", () => {
  it("allows a full bake, with or without a sample count", () => {
    expect(partialBakeError([])).toBeNull();
    expect(partialBakeError(["--samples", "256"])).toBeNull();
  });

  // `yarn bake` rebuilds the scene and re-exports every model with new
  // lightmap UVs, so baking only part of it would leave the rest of the
  // lightmaps on the old UVs.
  it.each(["--sets", "--only", "--themes"])("refuses %s", (flag) => {
    expect(partialBakeError([flag, "christmas"])).toMatch(/bake_lightmaps\.py/);
  });
});
