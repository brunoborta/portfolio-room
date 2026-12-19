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
  // An error: a red disc with a white cross.
  error: [
    ["#C8281E", 4, 1, 8, 14],
    ["#C8281E", 1, 4, 14, 8],
    ["#C8281E", 2, 2, 12, 12],
    [palette.paper, 5, 5, 2, 2],
    [palette.paper, 7, 7, 2, 2],
    [palette.paper, 9, 9, 2, 2],
    [palette.paper, 9, 5, 2, 2],
    [palette.paper, 5, 9, 2, 2],
  ],
  // borta.exe: a little computer.
  computer: [
    [palette.dark, 1, 2, 14, 10],
    ["#6FB7E8", 2, 3, 12, 8],
    ["#2D3671", 3, 4, 5, 1],
    ["#2D3671", 3, 6, 7, 1],
    [palette.shadow, 6, 12, 4, 1],
    [palette.face, 3, 13, 10, 2],
  ],
  // system.nfo: a page with an "i" on it.
  nfo: [
    [palette.paper, 3, 1, 10, 14],
    [palette.shadow, 12, 2, 1, 13],
    [palette.shadow, 3, 14, 10, 1],
    ["#2F5FB3", 7, 3, 2, 2],
    ["#2F5FB3", 7, 6, 2, 6],
    ["#2F5FB3", 6, 11, 4, 1],
  ],
  // A .url file: a globe.
  link: [
    ["#2F5FB3", 4, 1, 8, 14],
    ["#2F5FB3", 1, 4, 14, 8],
    ["#2F5FB3", 2, 2, 12, 12],
    ["#6FB7E8", 3, 3, 10, 10],
    ["#4E9A4A", 4, 4, 4, 3],
    ["#4E9A4A", 9, 8, 3, 3],
    ["#2F5FB3", 7, 2, 1, 12],
    ["#2F5FB3", 2, 7, 12, 1],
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
