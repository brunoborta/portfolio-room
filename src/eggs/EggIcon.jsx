import { shapes as os } from "../os/iconShapes";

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
  dark: [
    ["#1C1A2B", 0, 0, 16, 16],
    ["#F2D16B", 5, 3, 5, 10],
    ["#F2D16B", 4, 5, 2, 6],
    ["#1C1A2B", 8, 4, 3, 8],
    ["#F4F5F9", 12, 3, 1, 1],
    ["#F4F5F9", 2, 12, 1, 1],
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

const EggIcon = ({ id, size = 56 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {(shapes[id] ?? os.text).map(([fill, x, y, w, h], i) => (
      <rect key={i} fill={fill} x={x} y={y} width={w} height={h} />
    ))}
  </svg>
);

export default EggIcon;
