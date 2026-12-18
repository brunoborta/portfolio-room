import { afterEach, describe, expect, it, vi } from "vitest";
import { asset } from "./asset";

afterEach(() => vi.unstubAllEnvs());

describe("asset", () => {
  it("leaves the path alone when the site is at the root", () => {
    vi.stubEnv("BASE_URL", "/");
    expect(asset("/models/Room.gltf")).toBe("/models/Room.gltf");
  });

  // GitHub Pages serves the project under its repository's name.
  it("puts the path under the site's folder", () => {
    vi.stubEnv("BASE_URL", "/portfolio-room/");
    expect(asset("/models/Room.gltf")).toBe("/portfolio-room/models/Room.gltf");
    expect(asset("media/song.mp3")).toBe("/portfolio-room/media/song.mp3");
  });
});
