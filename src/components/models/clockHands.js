const HOUR = Math.PI / 6; // 30 degrees on the face
const MINUTE = Math.PI / 30; // 6 degrees

// The hands' turns for `now`, wound on by `hours` more: each hour the
// minute hand goes once round and the hour hand a twelfth.
export function clockHands(now, hours = 0) {
  const minutes = now.getMinutes() + hours * 60;
  return {
    hourRotation: ((now.getHours() % 12) + minutes / 60) * HOUR,
    minuteRotation: minutes * MINUTE,
  };
}
