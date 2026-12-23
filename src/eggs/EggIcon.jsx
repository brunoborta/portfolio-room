import { shapes as os } from "../os/iconShapes";
import { SEASON } from "../lighting/season";

// 16x16 pixel pictures for the achievements, drawn like BortaOS's icons.
const shapes = {
  purifier: [
    ["#E6E8EF", 6, 1, 4, 2],
    ["#E6E8EF", 4, 2, 3, 2],
    ["#E6E8EF", 9, 2, 3, 2],
    ["#F4F5F9", 4, 6, 8, 9],
    ["#C3C8D8", 4, 14, 8, 1],
    ["#6FB7E8", 6, 8, 4, 2],
  ],
  chair: [
    ["#3D5BD9", 4, 1, 8, 7],
    ["#3D5BD9", 3, 8, 10, 2],
    ["#2A2F45", 7, 10, 2, 3],
    ["#2A2F45", 3, 13, 10, 1],
    ["#2A2F45", 3, 14, 1, 1],
    ["#2A2F45", 12, 14, 1, 1],
  ],
  // Black or White: the theme switch's sun and moon, a half each.
  dark: [
    ["#F4F5F9", 0, 0, 8, 16],
    ["#1C1A2B", 8, 0, 8, 16],
    ["#E8B931", 2, 6, 4, 4],
    ["#F2D16B", 3, 7, 2, 2],
    ["#C08E14", 3, 3, 2, 2],
    ["#C08E14", 3, 11, 2, 2],
    ["#C08E14", 0, 7, 1, 2],
    ["#C08E14", 7, 7, 1, 2],
    ["#C08E14", 1, 4, 1, 1],
    ["#C08E14", 6, 4, 1, 1],
    ["#C08E14", 1, 11, 1, 1],
    ["#C08E14", 6, 11, 1, 1],
    ["#F2D16B", 11, 3, 3, 1],
    ["#F2D16B", 10, 4, 3, 1],
    ["#F2D16B", 9, 5, 3, 1],
    ["#F2D16B", 9, 6, 2, 4],
    ["#F2D16B", 9, 10, 3, 1],
    ["#F2D16B", 10, 11, 3, 1],
    ["#F2D16B", 11, 12, 3, 1],
    ["#F4F5F9", 14, 7, 1, 1],
    ["#F4F5F9", 13, 1, 1, 1],
  ],
  chapters: [
    ["#F4F5F9", 1, 5, 6, 6],
    ["#F4F5F9", 9, 5, 6, 6],
    ["#2A2F45", 3, 6, 2, 4],
    ["#2A2F45", 11, 6, 2, 1],
    ["#2A2F45", 12, 7, 1, 1],
    ["#2A2F45", 11, 8, 1, 1],
    ["#2A2F45", 11, 9, 2, 1],
  ],
  record: [
    ["#C08E14", 9, 1, 6, 6],
    ["#E8B931", 10, 2, 4, 4],
    ["#C08E14", 7, 6, 3, 3],
    ["#111118", 2, 10, 12, 3],
    ["#6B4423", 2, 13, 12, 2],
  ],
  bin: [
    ["#9AA0B4", 2, 1, 5, 2],
    ["#9AA0B4", 1, 3, 2, 3],
    ["#F4F5F9", 4, 6, 9, 9],
    ["#C3C8D8", 4, 14, 9, 1],
    ["#7B7B86", 6, 15, 3, 1],
  ],
  hidden: [
    ["#F4F5F9", 2, 6, 12, 5],
    ["#F4F5F9", 4, 5, 8, 7],
    ["#3D5BD9", 6, 6, 4, 5],
    ["#111118", 7, 7, 2, 3],
  ],
  // A great helm, the Black Knight's.
  scratch: [
    ["#C3C8D8", 5, 1, 6, 1],
    ["#9AA0B4", 4, 2, 8, 12],
    ["#7B7B86", 11, 2, 1, 12],
    ["#111118", 5, 6, 6, 1],
    ["#111118", 6, 9, 1, 1],
    ["#111118", 8, 9, 1, 1],
    ["#111118", 10, 9, 1, 1],
    ["#111118", 7, 11, 1, 1],
    ["#111118", 9, 11, 1, 1],
  ],
  // A clapperboard.
  // A crown.
  king: [
    ["#E8B931", 2, 4, 2, 7],
    ["#E8B931", 7, 2, 2, 9],
    ["#E8B931", 12, 4, 2, 7],
    ["#E8B931", 4, 7, 3, 4],
    ["#E8B931", 9, 7, 3, 4],
    ["#C08E14", 2, 11, 12, 3],
    ["#E5484D", 7, 12, 2, 1],
    ["#3D5BD9", 4, 12, 1, 1],
    ["#3D5BD9", 11, 12, 1, 1],
  ],
  // A rubber duck, facing left.
  duck: [
    ["#F2C230", 3, 3, 6, 5],
    ["#F2C230", 2, 9, 12, 4],
    ["#F2C230", 4, 8, 6, 1],
    ["#F2C230", 12, 7, 2, 2],
    ["#D9A514", 3, 13, 10, 1],
    ["#D9A514", 9, 9, 3, 2],
    ["#F07A1A", 0, 5, 3, 2],
    ["#111118", 5, 4, 1, 1],
  ],
  // The clock, its hands at ten to two.
  time: [
    ["#C9A27A", 4, 1, 8, 14],
    ["#C9A27A", 1, 4, 14, 8],
    ["#C9A27A", 2, 2, 12, 12],
    ["#FFF6E6", 4, 3, 8, 10],
    ["#FFF6E6", 3, 4, 10, 8],
    ["#2A2F45", 7, 4, 2, 4],
    ["#2A2F45", 9, 7, 3, 1],
    ["#E5484D", 7, 7, 2, 2],
  ],
  // A speaker, muted.
  silence: [
    ["#C3C8D8", 2, 6, 3, 4],
    ["#C3C8D8", 5, 4, 2, 8],
    ["#C3C8D8", 7, 2, 1, 12],
    ["#E5484D", 10, 5, 1, 1],
    ["#E5484D", 11, 6, 1, 1],
    ["#E5484D", 12, 7, 1, 2],
    ["#E5484D", 13, 9, 1, 1],
    ["#E5484D", 14, 10, 1, 1],
    ["#E5484D", 14, 5, 1, 1],
    ["#E5484D", 13, 6, 1, 1],
    ["#E5484D", 11, 9, 1, 1],
    ["#E5484D", 10, 10, 1, 1],
  ],
  // The rubber duck squeezed flat, its eye shut, shaking at the sides.
  pressure: [
    ["#F2C230", 3, 6, 7, 3],
    ["#F2C230", 1, 9, 14, 4],
    ["#F2C230", 13, 8, 2, 1],
    ["#D9A514", 2, 13, 12, 1],
    ["#D9A514", 9, 10, 3, 1],
    ["#F07A1A", 0, 7, 3, 1],
    ["#111118", 5, 7, 2, 1],
    ["#C3C8D8", 0, 10, 1, 2],
    ["#C3C8D8", 15, 10, 1, 2],
  ],
  // A step below the flag at the top of the stairs.
  halfway: [
    ["#E8B931", 1, 12, 4, 3],
    ["#E8B931", 5, 9, 4, 6],
    ["#E8B931", 9, 6, 6, 9],
    ["#C08E14", 1, 14, 14, 1],
    ["#2A2F45", 6, 5, 2, 2],
    ["#3D5BD9", 6, 7, 2, 2],
    ["#2A2F45", 13, 1, 1, 5],
    ["#E5484D", 10, 1, 3, 2],
  ],
  movies: [
    ["#F4F5F9", 1, 2, 14, 3],
    ["#2A2F45", 3, 2, 2, 3],
    ["#2A2F45", 7, 2, 2, 3],
    ["#2A2F45", 11, 2, 2, 3],
    ["#2A2F45", 1, 6, 14, 9],
    ["#F4F5F9", 3, 9, 10, 1],
    ["#F4F5F9", 3, 12, 6, 1],
  ],
  dragon: os.dragon,
  trash: os.trashFull,
  projects: os.folder,
  snake: os.snake,
  email: os.contact,
  playlist: os.sheet,
  oops: os.error,
};

// Shake It Off is found by shaking the tree in the holidays and by making
// a fish jump the rest of the year: its icon shows the one in the room.
const shake = {
  // The tree, its top swung to one side.
  christmas: [
    ["#F2C230", 9, 1, 2, 2],
    ["#2F6B4F", 8, 3, 3, 2],
    ["#2F6B4F", 7, 5, 4, 3],
    ["#2F6B4F", 6, 8, 6, 3],
    ["#2F6B4F", 4, 11, 8, 2],
    ["#7A5230", 7, 13, 2, 2],
    ["#C3C8D8", 13, 3, 1, 3],
    ["#C3C8D8", 3, 4, 1, 3],
  ],
  // A little fish shaking itself out of a splash.
  normal: [
    ["#F07A1A", 4, 6, 7, 4],
    ["#F07A1A", 5, 5, 5, 1],
    ["#F07A1A", 5, 10, 5, 1],
    ["#F07A1A", 3, 7, 1, 2],
    ["#D9651A", 6, 4, 3, 1],
    ["#F07A1A", 11, 7, 1, 2],
    ["#F07A1A", 12, 6, 1, 4],
    ["#F07A1A", 13, 5, 1, 6],
    ["#FFF6E6", 8, 6, 1, 4],
    ["#111118", 5, 7, 1, 1],
    ["#C3C8D8", 1, 3, 1, 3],
    ["#C3C8D8", 14, 1, 1, 3],
    ["#6FB7E8", 3, 13, 10, 1],
    ["#6FB7E8", 5, 12, 1, 1],
    ["#6FB7E8", 10, 12, 1, 1],
  ],
};

const shapeOf = (id, season) =>
  id === "shake" ? shake[season] : (shapes[id] ?? os.text);

const EggIcon = ({ id, size = 56, season = SEASON }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {shapeOf(id, season).map(([fill, x, y, w, h], i) => (
      <rect key={i} fill={fill} x={x} y={y} width={w} height={h} />
    ))}
  </svg>
);

export default EggIcon;
