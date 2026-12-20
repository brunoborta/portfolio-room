import { palette } from "./retro";

// A checkbox drawn in pixels, like BortaOS's icons: the ballot box
// characters turn into colored emoji on phones. The frame and the tick take
// the text's color, so they follow a highlighted menu item.
const FRAME = [
  [0, 0, 9, 1],
  [0, 8, 9, 1],
  [0, 0, 1, 9],
  [8, 0, 1, 9],
];
const TICK = [
  [2, 4, 1, 2],
  [3, 5, 1, 2],
  [4, 6, 1, 2],
  [5, 5, 1, 2],
  [6, 4, 1, 2],
  [7, 3, 1, 2],
];

const rect = ([x, y, w, h], fill) => (
  <rect key={`${x},${y}`} x={x} y={y} width={w} height={h} fill={fill} />
);

const PixelCheck = ({ checked }) => (
  <svg
    width="0.9em"
    height="0.9em"
    viewBox="0 0 9 9"
    shapeRendering="crispEdges"
    aria-hidden="true"
    data-checked={checked}
    style={{ verticalAlign: "-0.1em", marginRight: "0.4em", flex: "none" }}
  >
    {rect([1, 1, 7, 7], palette.paper)}
    {FRAME.map((r) => rect(r, "currentColor"))}
    {checked && TICK.map((r) => rect(r, palette.ink))}
  </svg>
);

export default PixelCheck;
