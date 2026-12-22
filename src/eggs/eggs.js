// The easter eggs, each named after a song.
export const EGGS = [
  { id: "purifier", song: "Smoke on the Water", artist: "Deep Purple" },
  { id: "chair", song: "You Spin Me Round", artist: "Dead or Alive" },
  { id: "dark", song: "Paint It Black", artist: "The Rolling Stones" },
  { id: "chapters", song: "Links 2 3 4", artist: "Rammstein" },
  {
    id: "record",
    song: "Video Killed the Radio Star",
    artist: "The Buggles",
  },
  { id: "bin", song: "Smells Like Teen Spirit", artist: "Nirvana" },
  // Dragoncraft, from the desktop or from its project folder.
  { id: "dragon", song: "My Favourite Game", artist: "The Cardigans" },
  { id: "trash", song: "Bye Bye Bye", artist: "NSYNC" },
  // Show hidden files, turned on in BortaOS.
  {
    id: "hidden",
    song: "I Still Haven't Found What I'm Looking For",
    artist: "U2",
  },
  // könig.jpg, hidden in Photos: about-me.txt says to go and check it.
  { id: "king", song: "Hail to the King", artist: "Avenged Sevenfold" },
  { id: "projects", song: "Workin' Day and Night", artist: "Michael Jackson" },
  { id: "snake", song: "Anaconda", artist: "Nicki Minaj" },
  {
    id: "email",
    song: "Signed, Sealed, Delivered (I'm Yours)",
    artist: "Stevie Wonder",
  },
  // borta.exe: running BortaOS inside itself.
  { id: "oops", song: "Oops!... I Did It Again", artist: "Britney Spears" },
  // The Black Knight's picture, in Photos' hidden movies folder.
  {
    id: "scratch",
    song: "Always Look on the Bright Side of Life",
    artist: "Monty Python",
  },
  // The rubber duck in the top drawer, squeezed.
  { id: "duck", song: "Duck and Run", artist: "3 Doors Down" },
  // The tree shaken (and, when it comes, a fish jumping in the aquarium).
  { id: "shake", song: "Shake It Off", artist: "Taylor Swift" },
  // The clock's hands spun round twelve hours.
  { id: "time", song: "Time", artist: "Pink Floyd" },
  // Two minutes without a move: the music stops and the lights go down.
  { id: "silence", song: "The Sound of Silence", artist: "Simon & Garfunkel" },
  // The duck squeezed ten times in a row, each soon after the last.
  { id: "pressure", song: "Under Pressure", artist: "Queen" },
  // Half the clues in watchlist.xls matched to their movie, rounded up.
  { id: "halfway", song: "One Step Closer", artist: "Linkin Park" },
  // Every clue in watchlist.xls matched to its movie.
  {
    id: "movies",
    song: "(I've Had) The Time of My Life",
    artist: "Bill Medley & Jennifer Warnes",
  },
  // The last one: every song in playlist.xls matched to its artist.
  { id: "playlist", song: "The Final Countdown", artist: "Europe" },
];

// The songs playlist.xls asks about: every egg but its own.
export const PLAYLIST = EGGS.filter((egg) => egg.id !== "playlist");

export const eggById = Object.fromEntries(EGGS.map((egg) => [egg.id, egg]));

export const CHAPTERS = [1, 2, 3, 4];
export const PROJECTS = ["project-1", "project-2", "project-3", "project-4"];
