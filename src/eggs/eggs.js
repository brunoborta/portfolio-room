// The easter eggs, each named after a song.
export const EGGS = [
  { id: "purifier", song: "Smoke on the Water", artist: "Deep Purple" },
  { id: "chair", song: "You Spin Me Round", artist: "Dead or Alive" },
  { id: "dark", song: "Paint It Black", artist: "The Rolling Stones" },
  { id: "chapters", song: "Links 2 3 4", artist: "Rammstein" },
  { id: "record", song: "Play That Funky Music", artist: "Wild Cherry" },
  { id: "bin", song: "Open Your Heart", artist: "Madonna" },
  {
    id: "dragon",
    song: "Puff, the Magic Dragon",
    artist: "Peter, Paul and Mary",
  },
  { id: "trash", song: "Bye Bye Bye", artist: "NSYNC" },
  { id: "hidden", song: "Hide and Seek", artist: "Imogen Heap" },
  { id: "projects", song: "Workin' Day and Night", artist: "Michael Jackson" },
  { id: "snake", song: "Hungry Like the Wolf", artist: "Duran Duran" },
  { id: "email", song: "Please Mr. Postman", artist: "The Marvelettes" },
  // The last one: every song in playlist.xls matched to its artist.
  { id: "playlist", song: "The Final Countdown", artist: "Europe" },
];

// The songs playlist.xls asks about: every egg but its own.
export const PLAYLIST = EGGS.filter((egg) => egg.id !== "playlist");

export const eggById = Object.fromEntries(EGGS.map((egg) => [egg.id, egg]));

export const CHAPTERS = [1, 2, 3, 4];
export const PROJECTS = ["project-1", "project-2", "project-3", "project-4"];
