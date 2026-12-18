const TURN = 2 * Math.PI;

// Where a spin that starts at `angle` should stop: a whole number of turns
// from `rest`, at least most of a turn ahead. Spinning to "angle + a turn"
// would keep whatever offset a click mid-overshoot caught, and repeated
// clicks would leave the object askew.
export function spinTarget(angle, rest) {
  const turnsDone = Math.ceil((angle - rest) / TURN - 0.1);
  return rest + (turnsDone + 1) * TURN;
}
