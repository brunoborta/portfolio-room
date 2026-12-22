// Counts hits in a row: `hit(now)` is true on the `count`th, each within
// `gap` ms of the one before. A longer pause, or reaching the count, starts
// it over.
export function streak(count, gap) {
  let hits = 0;
  let last = -Infinity;
  return (now) => {
    hits = now - last <= gap ? hits + 1 : 1;
    last = now;
    if (hits < count) return false;
    hits = 0;
    last = -Infinity;
    return true;
  };
}
