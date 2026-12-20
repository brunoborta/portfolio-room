import { RIDDLES } from "./movies";
import { phoneWindow } from "./phone";
import { projectFiles } from "./projects";
import { asset } from "../utils/asset";

// BortaOS 3.11's disk. Ids are stable keys the store and the easter eggs
// can point at; `desktop` is an icon's center in desktop pixels.
// `hidden` entries only show once the visitor turns on "show hidden files".

export const DESKTOP = { width: 1024, height: 496 };

const center = { x: DESKTOP.width / 2, y: DESKTOP.height / 2 };

// Bruno's picture; the id stays photo-1, a key the store keeps.
const photos = [
  {
    id: "photo-1",
    name: "me.jpg",
    icon: "image",
    type: "image",
    app: "image",
    src: asset("/media/photos/me.jpg"),
    size: { w: 420, h: 340 },
  },
];

// Hidden in Photos until "Show hidden files" is on: an easter egg.
// TODO(bruno): the enigmatic photo.
const secrets = [
  {
    id: "enigma",
    name: "enigma.svg",
    icon: "image",
    type: "image",
    app: "image",
    hidden: true,
    src: asset("/media/photos/enigma-placeholder.svg"),
    size: { w: 420, h: 340 },
  },
  {
    // "King", in German.
    id: "koenig",
    name: "könig.jpg",
    icon: "image",
    type: "image",
    app: "image",
    hidden: true,
    src: asset("/media/photos/koenig.jpg"),
    size: { w: 420, h: 340 },
  },
];

// A phone game: a phone-shaped window as tall as the desktop. It opens in
// the gap between contact-me.exe and the icons on the right (an icon is 160
// px wide), which keeps the bottom-left corner clear for the achievements
// counter.
const DRAGONCRAFT_SIZE = phoneWindow(DESKTOP.height).size;
const GAP = { left: center.x + 80, right: DESKTOP.width - 88 - 80 };
const DRAGONCRAFT_WINDOW = {
  size: DRAGONCRAFT_SIZE,
  at: {
    x: Math.round(GAP.left + (GAP.right - GAP.left - DRAGONCRAFT_SIZE.w) / 2),
    y: 0,
  },
};

// Each project's folder and files, in the Projects folder.
const projects = projectFiles(DRAGONCRAFT_WINDOW);

const ABOUT_ME = `Welcome to my digital lair!

This is where all the magic happens. Literally.

What you're seeing here is a 3D model of my actual room, the epicenter of
my creativity.

Pull up a chair (virtually), relax, and take a look around. Spoiler alert:
this is where I turn tea into code (because for some reason, coffee is not
my thing).`;

// Photos' hidden movies folder. The visitor who opens it is caught looking
// for pirated movies, and finds movie stills, each named after a clue to
// its movie (see movies.js), and watchlist.xls to name them.
const movies = [
  {
    id: "torrent",
    name: "torrent.txt",
    icon: "text",
    type: "txt",
    app: "text",
    content:
      "Downloading movies? In this house?\n\nI paid for every single one of these. You freak.",
    size: { w: 400, h: 240 },
  },
  {
    id: "watchlist",
    name: "watchlist.xls",
    icon: "sheet",
    type: "sheet",
    app: "spreadsheet",
    sheet: "movies",
    size: { w: 520, h: 420 },
  },
  ...RIDDLES.map(({ clue }) => ({
    id: `movie-${clue}`,
    name: `${clue}.jpg`,
    icon: "image",
    type: "image",
    app: "image",
    src: asset(`/media/movies/${clue}.jpg`),
    size: { w: 420, h: 340 },
  })),
];

const moviesFolder = {
  id: "movies",
  name: "movies",
  icon: "folder",
  type: "folder",
  app: "folder",
  hidden: true,
  children: movies.map((m) => m.id),
  size: { w: 480, h: 372 },
};

// Bruno's poem, hidden in Documents. In Portuguese, as he wrote it.
const POEM = `Eu nunca fugi de trabalho,
Nem nunca almejei riquezas.
Fiz do ofício um caminho
E do meu suor, minha defesa.
Mas sempre que encontro abrigo,
Vem junto um novo castigo
Que me arrasta de volta à pobreza.

Quando a sorte enfim acena
E está disposta a me dar a mão,
Mal começo a ter sossego,
Vem logo abaixo a construção.
Eu me ergo e ainda insisto,
Mas se é tu quem manda nisto,
Me diga: qual é a tua intenção?

Se tu vê tudo, me explica:
Por que resolveu só assistir?
Se tu pode mudar o mundo,
Por que escolheu não intervir?
Ou não viu minha desgraça,
Ou não tem poder nem graça,
Ou viu tudo, e não quis agir.

Não quero resposta em parábola,
Nem promessa de outro lado.
Mesmo diante da minha miséria,
Eu não creio no teu reinado.
Mas se faz sentido ou diferença,
Se ainda há verdade nessa crença,
Venha cá, e me prove errado!`;

// The Documents folder: a decoy, the hidden poem, and the easter eggs'
// hidden spreadsheet.
const documents = [
  {
    id: "passwords",
    name: "passwords.txt",
    icon: "text",
    type: "txt",
    app: "text",
    content: "Not today, Satan :)",
    size: { w: 360, h: 220 },
  },
  {
    id: "poem",
    name: "poem.txt",
    icon: "text",
    type: "txt",
    app: "text",
    hidden: true,
    content: POEM,
    size: { w: 440, h: 460 },
  },
  {
    id: "playlist",
    name: "playlist.xls",
    icon: "sheet",
    type: "sheet",
    app: "spreadsheet",
    hidden: true,
    size: { w: 520, h: 420 },
  },
];

export const entries = {
  "contact-me": {
    id: "contact-me",
    name: "contact-me.exe",
    icon: "contact",
    type: "app",
    app: "contact",
    desktop: center,
    size: { w: 440, h: 440 },
  },
  photos: {
    id: "photos",
    name: "Photos",
    icon: "folder",
    type: "folder",
    app: "folder",
    children: [...photos, ...secrets, moviesFolder].map((p) => p.id),
    desktop: { x: 88, y: 56 },
    size: { w: 480, h: 372 },
  },
  "about-me": {
    id: "about-me",
    name: "about-me.txt",
    icon: "text",
    type: "txt",
    app: "text",
    content: ABOUT_ME,
    desktop: { x: 88, y: 156 },
    size: { w: 460, h: 320 },
  },
  "tea-not-coffee": {
    id: "tea-not-coffee",
    name: "tea-not-coffee.txt",
    icon: "text",
    type: "txt",
    app: "text",
    // TODO(bruno): real copy.
    content: "Tea, not coffee.\n\nThe full story is still brewing.",
    desktop: { x: 88, y: 256 },
    size: { w: 400, h: 260 },
  },
  todo: {
    id: "todo",
    name: "todo.txt",
    icon: "text",
    type: "txt",
    app: "text",
    // TODO(bruno): real copy.
    content: "[x] build a room\n[x] put a computer in it\n[ ] touch grass",
    desktop: { x: 88, y: 356 },
    size: { w: 400, h: 260 },
  },
  snake: {
    id: "snake",
    name: "snake.exe",
    icon: "snake",
    type: "app",
    app: "snake",
    desktop: { x: DESKTOP.width - 88, y: 56 },
    size: { w: 336, h: 380 },
  },
  dragoncraft: {
    id: "dragoncraft",
    // A shortcut to Dragoncraft, which also sits in its project folder.
    name: "my-fav-game.exe",
    icon: "dragon",
    type: "app",
    app: "dragoncraft",
    desktop: { x: DESKTOP.width - 88, y: 156 },
    ...DRAGONCRAFT_WINDOW,
  },
  projects: {
    id: "projects",
    name: "Projects",
    icon: "folder",
    type: "folder",
    app: "folder",
    children: projects.folders,
    desktop: { x: DESKTOP.width - 88, y: 256 },
    size: { w: 480, h: 372 },
  },
  documents: {
    id: "documents",
    name: "Documents",
    icon: "folder",
    type: "folder",
    app: "folder",
    children: documents.map((d) => d.id),
    desktop: { x: DESKTOP.width - 88, y: 344 },
    size: { w: 440, h: 300 },
  },
  // A folder like any other, holding what was deleted; its files can be
  // opened or put back, but not deleted. It can't be deleted either.
  trash: {
    id: "trash",
    name: "Trash",
    icon: "trash",
    type: "folder",
    app: "folder",
    desktop: { x: DESKTOP.width - 88, y: DESKTOP.height - 64 },
    size: { w: 440, h: 320 },
  },
  ...Object.fromEntries(
    [...photos, ...secrets, moviesFolder, ...movies].map((p) => [p.id, p])
  ),
  ...Object.fromEntries(projects.files.map((p) => [p.id, p])),
  ...Object.fromEntries(documents.map((d) => [d.id, d])),
};

export const desktopIds = [
  "photos",
  "about-me",
  "tea-not-coffee",
  "todo",
  "snake",
  "dragoncraft",
  "projects",
  "documents",
  "contact-me",
  "trash",
];
