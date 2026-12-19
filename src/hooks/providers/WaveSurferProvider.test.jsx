import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useIntro } from "../useIntro";
import song from "./songPeaks.json";

const wavesurfer = vi.hoisted(() => ({
  create: vi.fn(),
  load: vi.fn(),
  media: { preload: "metadata" },
}));

vi.mock("wavesurfer.js", () => ({
  default: {
    create: (options) => {
      wavesurfer.create(options);
      return {
        load: wavesurfer.load,
        getMediaElement: () => wavesurfer.media,
        on: vi.fn(),
        setOptions: vi.fn(),
        destroy: vi.fn(),
      };
    },
  },
}));

const { WaveSurferProvider } = await import("./WaveSurferProvider");

describe("WaveSurferProvider", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    wavesurfer.media.preload = "metadata";
    useIntro.setState({ loadingCompleted: false });
  });

  it("waits for the room to load before the song", () => {
    render(<WaveSurferProvider />);
    expect(wavesurfer.create).toHaveBeenCalledOnce();
    expect(wavesurfer.create.mock.calls[0][0].url).toBeUndefined();
    expect(wavesurfer.load).not.toHaveBeenCalled();
  });

  it("then streams the song in the background, with its peaks", () => {
    render(<WaveSurferProvider />);
    act(() => useIntro.setState({ loadingCompleted: true }));

    expect(wavesurfer.load).toHaveBeenCalledOnce();
    const [url, peaks, duration] = wavesurfer.load.mock.calls[0];
    expect(url).toMatch(/\/media\/song\.mp3$/);
    expect(peaks).toEqual([song.peaks]);
    expect(duration).toBe(song.duration);
    expect(wavesurfer.media.preload).toBe("auto");
  });
});
