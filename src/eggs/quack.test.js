import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

// A stand-in for the browser's Audio, recording what is played.
const stubAudio = () => {
  const made = [];
  vi.stubGlobal(
    "Audio",
    class {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.play = vi.fn(() => Promise.resolve());
        made.push(this);
      }
    }
  );
  return made;
};

describe("quack", () => {
  it("plays the quack from public/media", async () => {
    const made = stubAudio();
    const { quack } = await import("./quack");
    quack();
    expect(made).toHaveLength(1);
    expect(made[0].src).toMatch(/media\/quack-sound-effect\.mp3$/);
    expect(made[0].play).toHaveBeenCalledTimes(1);
  });

  // Squeezed again before it ends, the duck quacks again from the start.
  it("starts over on each squeeze, with the same sound", async () => {
    const made = stubAudio();
    const { quack } = await import("./quack");
    quack();
    made[0].currentTime = 0.3;
    quack();
    expect(made).toHaveLength(1);
    expect(made[0].currentTime).toBe(0);
    expect(made[0].play).toHaveBeenCalledTimes(2);
  });

  // Loaded when the drawer opens, so the first squeeze isn't late.
  it("can be loaded ahead, once, without playing", async () => {
    const made = stubAudio();
    const { loadQuack, quack } = await import("./quack");
    loadQuack();
    loadQuack();
    expect(made).toHaveLength(1);
    expect(made[0].preload).toBe("auto");
    expect(made[0].play).not.toHaveBeenCalled();
    quack();
    expect(made).toHaveLength(1);
    expect(made[0].play).toHaveBeenCalledTimes(1);
  });

  it("stays quiet where the browser won't play", async () => {
    const made = stubAudio();
    const { quack } = await import("./quack");
    quack();
    made[0].play = vi.fn(() => Promise.reject(new Error("not allowed")));
    expect(() => quack()).not.toThrow();
  });
});
