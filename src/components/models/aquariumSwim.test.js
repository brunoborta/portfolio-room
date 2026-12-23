import { describe, expect, it } from "vitest";
import {
  OBSTACLES,
  SWIM_BOUNDS,
  WATER_SURFACE,
  fishPose,
  NO_JUMP,
  canJump,
  isJumping,
  leap,
  pickJumper,
  swimPaths,
  tailAngle,
} from "./aquariumSwim";

// Each fish's place in the aquarium's own space (its Root node), as in
// public/models/Aquarium.gltf.
const REST = [
  [-0.3, 1.92, 0.05],
  [0.3, 2.04, 0.12],
  [0.05, 1.82, -0.08],
  [-0.55, 2.08, 0.15],
  [0.58, 1.88, -0.02],
];
const paths = swimPaths(REST);
const times = Array.from({ length: 600 }, (_, i) => i * 0.1);

describe("fishPose", () => {
  it("keeps every fish inside the water", () => {
    for (const path of paths) {
      for (const t of times) {
        const { x, y, z } = fishPose(path, t);
        expect(x).toBeGreaterThanOrEqual(SWIM_BOUNDS.x[0]);
        expect(x).toBeLessThanOrEqual(SWIM_BOUNDS.x[1]);
        expect(y).toBeGreaterThanOrEqual(SWIM_BOUNDS.y[0]);
        expect(y).toBeLessThanOrEqual(SWIM_BOUNDS.y[1]);
        expect(z).toBeGreaterThanOrEqual(SWIM_BOUNDS.z[0]);
        expect(z).toBeLessThanOrEqual(SWIM_BOUNDS.z[1]);
      }
    }
  });

  // A fish's nose is its +x: turned by `heading` about y, it points along
  // the way it moves.
  it("faces the way it swims", () => {
    for (const path of paths) {
      for (const t of [0, 1.3, 4.7, 9.1]) {
        const now = fishPose(path, t);
        const next = fishPose(path, t + 0.01);
        const move = [next.x - now.x, next.z - now.z];
        const nose = [Math.cos(now.heading), -Math.sin(now.heading)];
        const length = Math.hypot(...move);
        const cos = (move[0] * nose[0] + move[1] * nose[1]) / length;
        expect(cos).toBeGreaterThan(0.99);
      }
    }
  });

  // A fish is about 0.22 long and 0.14 tall: anywhere its body could reach
  // over the little house or a rock, it swims above it.
  it("swims over the house and the rocks, not through them", () => {
    for (const path of paths) {
      for (const t of times) {
        const { x, y, z } = fishPose(path, t);
        for (const { name, x: ox, z: oz, top } of OBSTACLES) {
          const over =
            x > ox[0] - 0.11 &&
            x < ox[1] + 0.11 &&
            z > oz[0] - 0.11 &&
            z < oz[1] + 0.11;
          if (over) expect(y - 0.07, name).toBeGreaterThan(top);
        }
      }
    }
  });

  // A fish drifts up and down along its loop, but always on a gentle
  // slope: never more than about 20 degrees from level.
  it("rises and sinks gently, never climbing sharply", () => {
    for (const path of paths) {
      const heights = times.map((t) => fishPose(path, t).y);
      expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(0.07);
      for (const t of times) {
        const now = fishPose(path, t);
        const next = fishPose(path, t + 0.01);
        const level = Math.hypot(next.x - now.x, next.z - now.z);
        expect(Math.abs(next.y - now.y) / level).toBeLessThan(0.36);
      }
    }
  });

  // Its nose tilts up as it rises and down as it sinks.
  it("points its nose up or down the way it's going", () => {
    for (const path of paths) {
      for (const t of [0.5, 2.2, 5.9, 11.3]) {
        const now = fishPose(path, t);
        const next = fishPose(path, t + 0.01);
        const level = Math.hypot(next.x - now.x, next.z - now.z);
        const climb = Math.atan2(next.y - now.y, level);
        expect(Math.abs(now.pitch - climb)).toBeLessThan(0.02);
      }
    }
  });

  // Each loop keeps about the height the .blend gave its fish.
  it("swims each fish at the height the .blend put it", () => {
    paths.forEach((path, i) => {
      expect(Math.abs(path.height - REST[i][1])).toBeLessThan(0.05);
    });
  });

  it("doesn't send two fish round the same loop", () => {
    const keys = paths.map(
      (p) => `${p.center.x}:${p.center.z}:${p.radius.x}:${p.radius.z}`
    );
    expect(new Set(keys).size).toBe(paths.length);
  });
});

describe("a fish's jump", () => {
  const jumpedAt = 3;
  // Only fish swimming near the surface jump: from deeper the climb would
  // be taller than the leap is long.
  const jumpers = paths.filter(canJump);
  const jumps = paths.map((path) => leap(path, jumpedAt, NO_JUMP));
  // Every hundredth of a second from the jump on, while it lasts.
  const during = (path, jump) =>
    times.map((t) => jumpedAt + t / 10).filter((t) => isJumping(path, t, jump));
  const landing = (path, jump) => Math.max(...during(path, jump)) + 0.01;

  it("is up to the fish near the surface", () => {
    expect(jumpers.length).toBeGreaterThanOrEqual(2);
    expect(jumpers.length).toBeLessThan(paths.length);
  });

  // Its whole body clears the water (a fish is 0.14 tall), well clear.
  it("leaps well clear of the water", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      const tops = during(path, jumps[i]).map(
        (t) => fishPose(path, t, jumps[i]).y
      );
      expect(Math.max(...tops) - 0.07).toBeGreaterThan(WATER_SURFACE + 0.1);
    });
  });

  it("swims exactly as before until it jumps", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      expect(fishPose(path, jumpedAt - 1, jumps[i])).toEqual(
        fishPose(path, jumpedAt - 1)
      );
    });
  });

  // It lands further along its own loop and swims on from there, without
  // a jolt where the jump ends.
  it("lands back on its loop and swims on smoothly", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      const end = landing(path, jumps[i]);
      const { center, radius } = path;
      for (const t of [end, end + 2.5]) {
        const { x, z } = fishPose(path, t, jumps[i]);
        const onLoop =
          ((x - center.x) / radius.x) ** 2 + ((z - center.z) / radius.z) ** 2;
        expect(onLoop).toBeCloseTo(1, 3);
      }
      const before = fishPose(path, end - 0.02, jumps[i]);
      const after = fishPose(path, end, jumps[i]);
      expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeLessThan(
        0.01
      );
      expect(Math.abs(after.y - before.y)).toBeLessThan(0.01);
    });
  });

  // A jump lasts about a second, not an instant and not a long float.
  it("lasts about a second", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      const length = during(path, jumps[i]).length / 100;
      expect(length).toBeGreaterThan(0.7);
      expect(length).toBeLessThan(1.6);
    });
  });

  // An open arc, like a "(" on its side: it carries well forward, level at
  // the top, and turns over there in a round curve, not a sharp ^.
  it("arcs forward through the air instead of going up and straight down", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      const poses = during(path, jumps[i]).map((t) =>
        fishPose(path, t, jumps[i])
      );
      const first = poses[0];
      const far = Math.max(
        ...poses.map(({ x, z }) => Math.hypot(x - first.x, z - first.z))
      );
      expect(far).toBeGreaterThan(0.6);
      const top = poses.reduce((a, b) => (b.y > a.y ? b : a));
      expect(Math.abs(top.pitch)).toBeLessThan(0.15);
      poses.slice(1).forEach((pose, k) => {
        const last = poses[k];
        if (pose.y < WATER_SURFACE) return;
        const moved = Math.hypot(
          pose.x - last.x,
          pose.y - last.y,
          pose.z - last.z
        );
        // Turning over no tighter than a circle 0.08 across the top.
        expect(Math.abs(pose.pitch - last.pitch) / moved).toBeLessThan(
          1 / 0.08
        );
      });
    });
  });

  // A click never leaves a fish idling: if it's at a bend, it dashes on to
  // the straight stretch it leaps from, quickly and without a jolt.
  it("dashes off as soon as it's clicked, leaping within moments", () => {
    for (const path of jumpers) {
      for (let clicked = 0; clicked < 30; clicked += 0.5) {
        const jump = leap(path, clicked, NO_JUMP);
        expect(jump.at - clicked).toBeLessThan(1.5);
        const step = (t, j) => {
          const a = fishPose(path, t, j);
          const b = fishPose(path, t + 0.01, j);
          return Math.hypot(b.x - a.x, b.z - a.z);
        };
        if (jump.at - clicked > 0.4) {
          const dashing = jump.at - (jump.at - clicked) / 2;
          expect(step(dashing, jump)).toBeGreaterThan(
            2 * step(dashing, NO_JUMP)
          );
        }
        for (let t = clicked - 0.05; t < jump.at + 0.05; t += 0.01) {
          expect(step(t, jump)).toBeLessThan(0.02);
        }
      }
    }
  });

  // Out of the water it flies straight, whenever it was clicked: it may
  // swim on a moment to a straight stretch of its loop before leaping.
  it("flies straight while out of the water", () => {
    for (const path of jumpers) {
      for (let clicked = 0; clicked < 30; clicked += 0.5) {
        const jump = leap(path, clicked, NO_JUMP);
        expect(jump.at).toBeGreaterThanOrEqual(clicked);
        let turned = 0;
        let last = null;
        for (let t = jump.at; isJumping(path, t, jump); t += 0.01) {
          const { y, heading } = fishPose(path, t, jump);
          if (y - 0.07 < WATER_SURFACE) continue;
          if (last !== null) {
            turned += Math.abs(
              Math.atan2(Math.sin(heading - last), Math.cos(heading - last))
            );
          }
          last = heading;
        }
        expect(turned).toBeLessThan(0.35);
      }
    }
  });

  it("leaps nose up and dives back nose down, never straight up", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      const pitches = during(path, jumps[i]).map(
        (t) => fishPose(path, t, jumps[i]).pitch
      );
      expect(Math.max(...pitches.map(Math.abs))).toBeLessThanOrEqual(1.05);
      const half = Math.floor(pitches.length / 2);
      expect(Math.max(...pitches.slice(0, half))).toBeGreaterThan(0.5);
      expect(Math.min(...pitches.slice(half))).toBeLessThan(-0.5);
    });
  });

  it("stays in the water's bounds and clear of the house and rocks", () => {
    paths.forEach((path, i) => {
      if (!canJump(path)) return;
      for (const t of during(path, jumps[i])) {
        const { x, y, z } = fishPose(path, t, jumps[i]);
        expect(x).toBeGreaterThanOrEqual(SWIM_BOUNDS.x[0]);
        expect(x).toBeLessThanOrEqual(SWIM_BOUNDS.x[1]);
        expect(z).toBeGreaterThanOrEqual(SWIM_BOUNDS.z[0]);
        expect(z).toBeLessThanOrEqual(SWIM_BOUNDS.z[1]);
        for (const { name, x: ox, z: oz, top } of OBSTACLES) {
          const over =
            x > ox[0] - 0.11 &&
            x < ox[1] + 0.11 &&
            z > oz[0] - 0.11 &&
            z < oz[1] + 0.11;
          if (over) expect(y - 0.07, name).toBeGreaterThan(top);
        }
      }
    });
  });

  // A second jump starts from wherever the first one left the fish.
  it("jumps again from where the last jump landed", () => {
    const path = jumpers[0];
    const first = jumps[paths.indexOf(path)];
    const again = landing(path, first) + 1;
    const second = leap(path, again, first);
    const now = fishPose(path, again, first);
    const takeoff = fishPose(path, again, second);
    for (const axis of ["x", "y", "z"]) {
      expect(takeoff[axis]).toBeCloseTo(now[axis], 6);
    }
  });
});

describe("pickJumper", () => {
  const at = (i, t) => {
    const { x, y, z } = fishPose(paths[i], t);
    return { x, y, z };
  };
  const resting = paths.map(() => NO_JUMP);
  const wait = (i, t) => leap(paths[i], t, NO_JUMP).at - t;
  const jumpers = paths.map((_, i) => i).filter((i) => canJump(paths[i]));

  // A click shouldn't wait on a fish swimming round a bend when another
  // can leap sooner; when they all can leap at once, the nearest does.
  it("picks the jumper that can leap soonest, then the nearest", () => {
    for (let t = 0; t < 30; t += 0.5) {
      for (const i of paths.keys()) {
        const picked = pickJumper(paths, t, at(i, t), resting);
        expect(jumpers).toContain(picked);
        const soonest = Math.min(...jumpers.map((j) => wait(j, t)));
        expect(wait(picked, t)).toBeCloseTo(soonest, 6);
        if (jumpers.includes(i) && wait(i, t) === soonest) {
          expect(picked).toBe(i);
        }
      }
    }
  });

  it("leaves a fish that's already jumping, or about to, alone", () => {
    const t = 7;
    const jumper = jumpers[0];
    const jumps = [...resting];
    jumps[jumper] = leap(paths[jumper], t - 0.1, NO_JUMP);
    expect(pickJumper(paths, t, at(jumper, t), jumps)).not.toBe(jumper);
  });

  it("finds none when every jumper is busy", () => {
    const t = 7;
    const jumps = paths.map((path) => leap(path, t - 0.1, NO_JUMP));
    expect(pickJumper(paths, t, at(0, t), jumps)).toBe(-1);
  });
});

describe("tailAngle", () => {
  it("wags both ways, a little", () => {
    const angles = times.map((t) => tailAngle(t, 0));
    expect(Math.max(...angles)).toBeGreaterThan(0.3);
    expect(Math.min(...angles)).toBeLessThan(-0.3);
    expect(Math.max(...angles.map(Math.abs))).toBeLessThanOrEqual(0.5);
  });
});
