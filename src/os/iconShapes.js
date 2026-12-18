import { palette } from "./retro";

// 16x16 pixel icons, drawn as rects so they stay crisp at any scale.
export const shapes = {
  folder: [
    ["#E8B931", 1, 3, 6, 2],
    ["#E8B931", 1, 4, 14, 10],
    ["#C08E14", 1, 13, 14, 1],
    ["#F5D46A", 2, 6, 12, 1],
  ],
  text: [
    [palette.paper, 3, 1, 10, 14],
    [palette.shadow, 12, 2, 1, 13],
    [palette.shadow, 3, 14, 10, 1],
    [palette.ink, 5, 4, 6, 1],
    [palette.ink, 5, 6, 6, 1],
    [palette.ink, 5, 8, 6, 1],
    [palette.ink, 5, 10, 4, 1],
  ],
  image: [
    [palette.paper, 1, 2, 14, 12],
    ["#6FB7E8", 2, 3, 12, 6],
    ["#F2D16B", 10, 4, 2, 2],
    ["#4E9A4A", 2, 9, 12, 4],
    ["#2F6B2C", 5, 8, 4, 2],
  ],
  contact: [
    [palette.paper, 1, 3, 14, 10],
    [palette.shadow, 1, 12, 14, 1],
    ["#B35400", 2, 4, 2, 1],
    ["#B35400", 4, 5, 2, 1],
    ["#B35400", 6, 6, 4, 1],
    ["#B35400", 10, 5, 2, 1],
    ["#B35400", 12, 4, 2, 1],
  ],
  // A bin, and the same bin with paper sticking out once something is in it.
  trash: [
    ["#9AA0B4", 3, 3, 10, 2],
    ["#9AA0B4", 7, 1, 2, 2],
    ["#C3C8D8", 4, 5, 8, 10],
    ["#7B7B86", 6, 7, 1, 7],
    ["#7B7B86", 9, 7, 1, 7],
  ],
  trashFull: [
    [palette.paper, 5, 0, 4, 3],
    [palette.paper, 8, 1, 4, 3],
    ["#9AA0B4", 3, 3, 10, 2],
    ["#C3C8D8", 4, 5, 8, 10],
    ["#7B7B86", 6, 7, 1, 7],
    ["#7B7B86", 9, 7, 1, 7],
  ],
  sheet: [
    [palette.paper, 2, 1, 12, 14],
    [palette.shadow, 13, 2, 1, 13],
    [palette.shadow, 2, 14, 12, 1],
    ["#4E9A4A", 2, 1, 12, 3],
    ["#7B7B86", 6, 4, 1, 10],
    ["#7B7B86", 3, 7, 10, 1],
    ["#7B7B86", 3, 10, 10, 1],
  ],
  snake: [
    ["#111118", 1, 1, 14, 14],
    ["#7BD36B", 3, 8, 6, 2],
    ["#7BD36B", 7, 4, 2, 6],
    ["#7BD36B", 7, 4, 5, 2],
    ["#E8463A", 4, 4, 2, 2],
  ],
  dragon: [
    ["#2F6B2C", 2, 6, 10, 6],
    ["#2F6B2C", 9, 3, 5, 5],
    ["#4E9A4A", 3, 4, 4, 3],
    ["#F2D16B", 12, 4, 1, 1],
    ["#E8463A", 14, 6, 2, 1],
    ["#2F6B2C", 3, 12, 2, 2],
    ["#2F6B2C", 9, 12, 2, 2],
  ],
};
