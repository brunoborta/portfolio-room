import { describe, expect, it } from "vitest";
import { createParticles, stepSteam } from "./steam";

const steps = (particles, isOn, frames, elapsed = 10_000) => {
  for (let i = 0; i < frames; i++) stepSteam(particles, isOn, elapsed);
};

describe("stepSteam", () => {
  it("releases every puff once it is on", () => {
    const particles = createParticles(5);
    steps(particles, true, 1);
    expect(particles.every((p) => p.active && !p.invisible)).toBe(true);
  });

  // Turning the purifier off stops new puffs; the ones in the air rise out
  // instead of vanishing at once.
  it("lets the puffs in the air finish rising when turned off", () => {
    const particles = createParticles(5);
    steps(particles, true, 20);
    const heights = particles.map((p) => p.y);

    steps(particles, false, 1, 0);
    expect(particles.every((p) => p.active && !p.invisible)).toBe(true);
    particles.forEach((p, i) => expect(p.y).toBeGreaterThan(heights[i]));

    steps(particles, false, 500, 0);
    expect(particles.every((p) => !p.active && p.invisible)).toBe(true);
  });

  it("starts again after being turned off", () => {
    const particles = createParticles(5);
    steps(particles, true, 1);
    steps(particles, false, 500, 0);
    steps(particles, true, 1);
    expect(particles.every((p) => p.active && !p.invisible)).toBe(true);
  });
});
