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

const ABOUT_ME = `Things you should know about me, in the third person

1. Brazilian in Germany progress:
- Hates small talk: done
- Arrives on time: kinda
- Separates the trash correctly: almost there
- Plans dinner three weeks ahead: nope
- Survives February without complaining: not even close.
2. Built this entire room in Blender. Blender won most of the rounds.
3. Spent more time fixing 3D models than writing the code you're clicking on.
4. Hid a bunch of achievements in this site. Still loses his keys.
5. Knows every single song in the achievements by heart. Sings most of them wrong.
6. Watched the movies in the riddles more times than he will admit.
7. Writes TODO in the code and means it...eventually.
8. Plays Snake to test it. Has the highest score. Keeps testing every day.
9. The christmas tree will be replaced by an aquarium. Nobody asked the tree.
10. Writes all the texts and jokes of this site. Yes, he's the one to blame.
11. Thinks in Portuguese, codes in English, orders food in German.
12. Has opened DevTools on someone else's site just to see how they did it. You are probably doing it right now.
13. Named a variable "temp" in 2022. Nothing is more permanent than that variable.
14. Rewrote this portfolio more times than he updated his CV.
15. Made the computer in this room run better than his real one. Still searching Kleinanzeigen for a gaming PC.
16. Believes every bug is a feature until someone else finds it.
17. Has a commit called "final fix". And another called "final fix final".
18. Reads the docs. After trying everything else without any knowledge first.
19. Gets more excited about a smooth animation than most birthdays.
20. Keeps 400 browser tabs open "for research".
21. Writes the tests first. Mostly. Sometimes.
22. Has never once closed a terminal without being sure nothing was running in it. Ok, no one believed that one.
23. Talks to the rubber duck. The duck is usually nice, but has strong opinions.
24. Can explain a closure but not the rules of the game he coded.
25. Hid more details in this room than you've clicked. Keep looking.
26. Laughs at his own jokes. Nobody else does.
27. Says "that's a quick fix" before every two-day fix.
28. Drinks tea while coding. The tea is always cold by the time he remembers it.
29. Puts the umlauts on "könig" correctly. Go check. Still lost the battle with "Eichhörnchen".
30. Turned his own room into a website instead of cleaning it.`;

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
  // Every achievement found so far, and how many are left. Beside Photos:
  // the left column is full down to the achievements counter.
  achievements: {
    id: "achievements",
    name: "achievements.exe",
    icon: "trophy",
    type: "app",
    app: "achievements",
    desktop: { x: 200, y: 56 },
    size: { w: 520, h: 440 },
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
  "achievements",
  "trash",
];
