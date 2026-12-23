// Where the fish may swim, in the aquarium's own space (its Root node in
// public/models/Aquarium.gltf): inside the water, a fish's length clear of
// the glass, above the sand and below the surface.
export const SWIM_BOUNDS = {
  x: [-0.62, 0.62],
  y: [1.74, 2.16],
  z: [-0.2, 0.24],
};

// The water's top: a jumping fish leaps clear of it.
export const WATER_SURFACE = 2.24;

// What a fish must swim over or round, from public/models/Aquarium.gltf: each one's
// footprint on the sand (x, z) and its highest point.
export const OBSTACLES = [
  { name: "House", x: [0.25, 0.55], z: [-0.24, 0.04], top: 1.941 },
  { name: "Rock01", x: [-0.71, -0.45], z: [-0.3, -0.05], top: 1.787 },
  { name: "Rock02", x: [-0.49, -0.28], z: [-0.3, -0.13], top: 1.764 },
  { name: "Rock03", x: [-0.57, -0.41], z: [-0.13, 0.02], top: 1.712 },
];

// Half a fish's length (its body can reach that far on any side) and its
// height under its middle, plus the gap it keeps above what it swims over.
const REACH = 0.11;
const BELLY = 0.07;
const GAP = 0.02;

// Each fish's loop, in the .blend's fish order. Two swim the whole tank,
// high enough to pass over the house; one circles the rocks, left of the
// house; two pace the front glass, in front of the house and the rocks.
// Along the way each drifts `drift` up and down, `waves` times a lap: once
// is high on one side and low on the other, twice dips in the middle.
const LOOPS = [
  {
    center: { x: -0.24, z: 0.02 },
    radius: { x: 0.36, z: 0.14 },
    drift: 0.06,
    waves: 1,
  },
  {
    center: { x: 0, z: 0.02 },
    radius: { x: 0.5, z: 0.15 },
    drift: 0.045,
    waves: 2,
  },
  {
    center: { x: -0.33, z: 0.195 },
    radius: { x: 0.27, z: 0.035 },
    drift: -0.07,
    waves: 1,
  },
  {
    center: { x: 0, z: 0.03 },
    radius: { x: 0.58, z: 0.18 },
    drift: -0.045,
    waves: 2,
  },
  {
    center: { x: 0.33, z: 0.2 },
    radius: { x: 0.27, z: 0.03 },
    drift: 0.07,
    waves: 1,
  },
];

// How low a loop may swim: clear of everything its fish could reach over.
function floorOf({ center, radius }) {
  let floor = SWIM_BOUNDS.y[0];
  for (const { x, z, top } of OBSTACLES) {
    const over =
      center.x + radius.x > x[0] - REACH &&
      center.x - radius.x < x[1] + REACH &&
      center.z + radius.z > z[0] - REACH &&
      center.z - radius.z < z[1] + REACH;
    if (over) floor = Math.max(floor, top + BELLY + GAP);
  }
  return floor;
}

// One loop per fish, at about the height the .blend put it (raised if its
// loop passes over something), each a little faster and turned the other
// way from the one before, starting from where the fish rests.
export function swimPaths(rests) {
  return rests.map(([x, y], i) => {
    const loop = LOOPS[i % LOOPS.length];
    const { center, radius } = loop;
    const along = (x - center.x) / radius.x;
    const swing = Math.abs(loop.drift);
    return {
      ...loop,
      height: Math.min(
        Math.max(y, floorOf(loop) + swing),
        SWIM_BOUNDS.y[1] - swing
      ),
      speed: 0.35 + 0.07 * i,
      turn: i % 2 ? -1 : 1,
      phase: Math.acos(Math.min(Math.max(along, -1), 1)),
    };
  });
}

// A jump: the fish leaves its loop and flies straight to a point further
// round it, rising out of the water until its belly clears it by 0.12
// and falling back, in an open arc about LONG times as long as it is high.
const LEAP = WATER_SURFACE + BELLY + 0.12;
const LONG = 3.5;
const JUMP_LENGTH = 1.3;
// How round the arc's ends are: 1 is a plain sine, which would kink where
// the fish leaves its level swim; more eases it in and out.
const EASE = 1.5;
// Fish deeper than this below the surface (to their belly) don't jump:
// their arc would be taller than it is long.
const MAX_DEPTH = 0.14;
// The shortest flight that still reads as an arc, and the most the flight
// may turn from the way the fish swims as it takes off and lands.
const SHORTEST = 0.75;
const MAX_TURN = 0.7;
// How much faster, on average, a clicked fish dashes round a bend to the
// straight stretch it leaps from.
const DASH = 4;

// A fish that has never jumped. A jump is when it was clicked (`start`)
// and when it takes off (`at`), how far round its loop it already was from
// earlier jumps (`shift`), how much further round it dashes before taking
// off (`dash`), and how much further the leap carries it (`extra`).
export const NO_JUMP = {
  start: -Infinity,
  at: -Infinity,
  shift: 0,
  dash: 0,
  extra: 0,
};

export const canJump = ({ height }) =>
  WATER_SURFACE - (height + BELLY) <= MAX_DEPTH;

const angleAt = ({ speed, turn, phase }, t, shift) =>
  turn * speed * t + phase + shift;

const pointAt = ({ center, radius }, angle) => ({
  x: center.x + radius.x * Math.cos(angle),
  z: center.z + radius.z * Math.sin(angle),
});

// The way the loop runs at `angle`, as an angle in the x-z plane.
const runAt = ({ radius, turn }, angle) =>
  Math.atan2(
    radius.z * Math.cos(angle) * turn,
    -radius.x * Math.sin(angle) * turn
  );

const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// How fast a fish swims, along the loop, at `angle`.
const swimSpeed = ({ radius, speed }, angle) =>
  speed * Math.hypot(radius.x * Math.sin(angle), radius.z * Math.cos(angle));

// Whether a fish has a jump under way at `t`: in the air, or dashing to
// where it will take off.
const busy = (t, jump) => t < jump.at + JUMP_LENGTH;

// Whether a fish is in the middle of a jump at `t`.
export function isJumping(path, t, jump) {
  const since = t - jump.at;
  return since >= 0 && since < JUMP_LENGTH;
}

// How far round the loop a fish taking off at `from` (its angle) can land,
// flying straight no more than about LONG times its climb and turning
// little on the way; 0 if it can't fly far enough to arc.
function flightFrom(path, from) {
  const want = LONG * (LEAP - path.height);
  const start = pointAt(path, from);
  let best = 0;
  for (let step = 0.02; step < Math.PI; step += 0.02) {
    const angle = from + path.turn * step;
    const end = pointAt(path, angle);
    const way = Math.atan2(end.z - start.z, end.x - start.x);
    if (apart(way, runAt(path, from)) > MAX_TURN) break;
    if (apart(way, runAt(path, angle)) <= MAX_TURN) best = step;
    if (Math.hypot(end.x - start.x, end.z - start.z) >= want) break;
  }
  const end = pointAt(path, from + path.turn * best);
  const length = Math.hypot(end.x - start.x, end.z - start.z);
  return length >= SHORTEST ? best : 0;
}

// A jump asked for at `t`, after `last`: at once if the fish is on a
// straight enough stretch of its loop, or after a dash round to one.
export function leap(path, t, last) {
  const shift = last.shift + last.dash + last.extra;
  const now = angleAt(path, t, shift);
  let ahead = 0;
  let step = flightFrom(path, now);
  while (step === 0 && ahead < 2 * Math.PI) {
    ahead += 0.02;
    step = flightFrom(path, now + path.turn * ahead);
  }
  const wait = ahead / (DASH * path.speed);
  const dash = path.turn * (ahead - path.speed * wait);
  const at = t + wait;
  const lands = now + path.turn * ahead + path.turn * step;
  const extra = lands - angleAt(path, at + JUMP_LENGTH, shift + dash);
  return { start: t, at, shift, dash, extra };
}

// How far along a jump (0 to 1) a fish is at `s` of its time, leaving and
// landing at its swimming speed, `start` and `end`, and quickest between.
function along(s, start, end) {
  const s2 = s * s;
  const s3 = s2 * s;
  return 3 * s2 - 2 * s3 + start * (s3 - 2 * s2 + s) + end * (s3 - s2);
}

// Where a fish is at `t`: round its loop, drifting up and down with it; in
// a jump, eased off its loop onto a straight flight and back onto it
// further round, lifted out of the water and back on the way.
function placeAt(path, t, jump) {
  const { height, drift, waves } = path;
  if (!isJumping(path, t, jump)) {
    let angle;
    if (t < jump.start) angle = angleAt(path, t, jump.shift);
    else if (t < jump.at) {
      // Dashing: eased up to speed and back down to it by take-off.
      const s = (t - jump.start) / (jump.at - jump.start);
      angle = angleAt(path, t, jump.shift + jump.dash * s * s * (3 - 2 * s));
    } else angle = angleAt(path, t, jump.shift + jump.dash + jump.extra);
    return {
      ...pointAt(path, angle),
      y: height + drift * Math.cos(waves * angle),
    };
  }
  const shift = jump.shift + jump.dash;
  const from = angleAt(path, jump.at, shift);
  const to = angleAt(path, jump.at + JUMP_LENGTH, shift) + jump.extra;
  const start = pointAt(path, from);
  const end = pointAt(path, to);
  const scale = JUMP_LENGTH / Math.hypot(end.x - start.x, end.z - start.z);
  const u = along(
    (t - jump.at) / JUMP_LENGTH,
    swimSpeed(path, from) * scale,
    swimSpeed(path, to) * scale
  );
  const angle = from + (to - from) * u;
  const round = pointAt(path, angle);
  const arc = Math.sin(Math.PI * Math.min(Math.max(u, 0), 1));
  // How far off its loop, onto the straight flight: all of the way while
  // it's up, easing off and back on at either end.
  const off = 1 - (1 - arc) ** 3;
  const swim = height + drift * Math.cos(waves * angle);
  return {
    x: round.x + (start.x + (end.x - start.x) * u - round.x) * off,
    y: swim + (LEAP - swim) * arc ** EASE,
    z: round.z + (start.z + (end.z - start.z) * u - round.z) * off,
  };
}

// Where a fish is `t` seconds in, and which way it points: `heading`, the
// turn about y that points its nose (+x) the way it's going, then `pitch`,
// the tilt of its nose up or down.
export function fishPose(path, t, jump = NO_JUMP) {
  const now = placeAt(path, t, jump);
  const next = placeAt(path, t + 0.001, jump);
  return {
    ...now,
    heading: Math.atan2(-(next.z - now.z), next.x - now.x),
    pitch: Math.atan2(
      next.y - now.y,
      Math.hypot(next.x - now.x, next.z - now.z)
    ),
  };
}

// Which fish a click at `point` (in the aquarium's own space) makes jump,
// by its index, or -1 if none is free: of the fish that can jump and
// aren't already, the one that can take off soonest, then the nearest.
export function pickJumper(paths, t, point, jumps) {
  let picked = -1;
  let soonest = Infinity;
  let nearest = Infinity;
  paths.forEach((path, i) => {
    if (!canJump(path) || busy(t, jumps[i])) return;
    const at = leap(path, t, jumps[i]).at;
    const { x, y, z } = fishPose(path, t, jumps[i]);
    const distance = Math.hypot(x - point.x, y - point.y, z - point.z);
    if (at < soonest || (at === soonest && distance < nearest)) {
      picked = i;
      soonest = at;
      nearest = distance;
    }
  });
  return picked;
}

// The tail's swing about its hinge, `phase` keeping the fish out of step.
export const tailAngle = (t, phase) => 0.4 * Math.sin(9 * t + phase);
