// A checkbox drawn in pixels: the ballot box characters turn into colored
// emoji on phones. It is drawn on the pixel font's own grid (a pixel is an
// eighth of the font size), 7 pixels square, from a pixel under the line
// to one above the capitals. Smoothed like the letters, so every side keeps
// the same width at any scale. Hollow, in the text's color, so it follows a
// highlighted menu item.
const FRAME = [
  [0, 0, 7, 1],
  [0, 6, 7, 1],
  [0, 0, 1, 7],
  [6, 0, 1, 7],
];
// Inside the frame, a bold tick:
//  . . . . #
//  . . . # #
//  # . # # .
//  # # # . .
//  . # . . .
const TICK = [
  [5, 1],
  [4, 2],
  [5, 2],
  [1, 3],
  [3, 3],
  [4, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [2, 5],
];

const PixelCheck = ({ checked }) => (
  <svg
    width="0.875em"
    height="0.875em"
    viewBox="0 0 7 7"
    fill="currentColor"
    aria-hidden="true"
    data-checked={checked}
    style={{ verticalAlign: "-0.125em", marginRight: "0.375em", flex: "none" }}
  >
    {FRAME.map(([x, y, w, h]) => (
      <rect key={`${x},${y},${w}`} x={x} y={y} width={w} height={h} />
    ))}
    {checked &&
      TICK.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} />
      ))}
  </svg>
);

export default PixelCheck;
