// The shortest the marker gets, in pixels: still easy to see.
const MIN_HEIGHT = 32;

// Where the scroll marker sits on a track `trackHeight` tall, for a box
// scrolled as given; null when everything fits. `atEnd`: nothing more
// below.
export function scrollThumb(
  { scrollTop, scrollHeight, clientHeight },
  trackHeight
) {
  const hidden = scrollHeight - clientHeight;
  if (hidden <= 1) return null;
  const height = Math.max(
    MIN_HEIGHT,
    (trackHeight * clientHeight) / scrollHeight
  );
  const progress = Math.min(1, Math.max(0, scrollTop / hidden));
  return {
    height,
    top: progress * (trackHeight - height),
    atEnd: progress >= 0.99,
  };
}
