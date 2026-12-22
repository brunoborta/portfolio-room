// What counts as the visitor doing something.
const MOVES = [
  "pointermove",
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
];
// How often the quiet is checked: each move only notes its time.
const CHECK = 1000;

// Calls `onSilence` once nothing was done for `after` ms, the tab in view
// all along, then `onWake` on the next move, and stops listening. Returns a
// function that stops it sooner.
export function watchSilence({ after, onSilence, onWake }) {
  let last = Date.now();
  let silent = false;
  // Capturing, so a move stopped on its way (the OS windows stop clicks)
  // still counts, and a scroll inside a window too.
  const options = { capture: true, passive: true };

  const stop = () => {
    clearInterval(timer);
    MOVES.forEach((type) => window.removeEventListener(type, moved, options));
    document.removeEventListener("visibilitychange", shown);
  };
  function moved() {
    last = Date.now();
    if (!silent) return;
    stop();
    onWake();
  }
  // Only this tab's quiet counts: away from it, it starts over.
  function shown() {
    last = Date.now();
  }
  const timer = setInterval(() => {
    if (silent || document.hidden || Date.now() - last < after) return;
    silent = true;
    clearInterval(timer);
    onSilence();
  }, CHECK);

  MOVES.forEach((type) => window.addEventListener(type, moved, options));
  document.addEventListener("visibilitychange", shown);
  return stop;
}
