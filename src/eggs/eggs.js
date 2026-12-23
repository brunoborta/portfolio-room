// How rare an achievement is, from the easiest to the hardest. Picked by
// hand, for how hidden each one is.
export const RARITIES = ["Common", "Uncommon", "Rare", "Epic"];

// The easter eggs, each named after a song, with what finding it took
// (`how`) and its rarity, shown in achievements.exe.
export const EGGS = [
  {
    id: "purifier",
    song: "Smoke on the Water",
    artist: "Deep Purple",
    rarity: "Common",
    how: "Turned on the air purifier.",
  },
  {
    id: "chair",
    song: "You Spin Me Round",
    artist: "Dead or Alive",
    rarity: "Common",
    how: "Spun the chair.",
  },
  // The theme switched, either way. Its id is from when it was only to
  // the dark theme: kept, as visitors have it saved.
  {
    id: "dark",
    song: "Black or White",
    artist: "Michael Jackson",
    rarity: "Common",
    how: "Switched the room's theme.",
  },
  {
    id: "chapters",
    song: "Links 2 3 4",
    artist: "Rammstein",
    rarity: "Uncommon",
    how: "Went through all four chapters.",
  },
  {
    id: "record",
    song: "Video Killed the Radio Star",
    artist: "The Buggles",
    rarity: "Common",
    how: "Played the record on the gramophone.",
  },
  {
    id: "bin",
    song: "Smells Like Teen Spirit",
    artist: "Nirvana",
    rarity: "Common",
    how: "Opened the trash bin.",
  },
  // Dragoncraft, from the desktop or from its project folder.
  {
    id: "dragon",
    song: "My Favourite Game",
    artist: "The Cardigans",
    rarity: "Uncommon",
    how: "Played Dragoncraft.",
  },
  {
    id: "trash",
    song: "Bye Bye Bye",
    artist: "NSYNC",
    rarity: "Uncommon",
    how: "Threw a file in BortaOS's trash.",
  },
  // Show hidden files, turned on in BortaOS.
  {
    id: "hidden",
    song: "I Still Haven't Found What I'm Looking For",
    artist: "U2",
    rarity: "Rare",
    how: "Turned on hidden files in BortaOS.",
  },
  // könig.jpg, hidden in Photos: about-me.txt says to go and check it.
  {
    id: "king",
    song: "Hail to the King",
    artist: "Avenged Sevenfold",
    rarity: "Epic",
    how: "Found könig.jpg hidden in Photos.",
  },
  {
    id: "projects",
    song: "Work",
    artist: "Rihanna",
    rarity: "Uncommon",
    how: "Opened all four projects.",
  },
  {
    id: "snake",
    song: "Anaconda",
    artist: "Nicki Minaj",
    rarity: "Epic",
    how: "Scored 15 in snake.exe.",
  },
  {
    id: "email",
    song: "Signed, Sealed, Delivered (I'm Yours)",
    artist: "Stevie Wonder",
    rarity: "Uncommon",
    how: "Sent me a message.",
  },
  // borta.exe: running BortaOS inside itself.
  {
    id: "oops",
    song: "Oops!... I Did It Again",
    artist: "Britney Spears",
    rarity: "Rare",
    how: "Ran BortaOS inside BortaOS.",
  },
  // The Black Knight's picture, in Photos' hidden movies folder.
  {
    id: "scratch",
    song: "Always Look on the Bright Side of Life",
    artist: "Monty Python",
    rarity: "Rare",
    how: "Found the Black Knight in the hidden movies folder.",
  },
  // The rubber duck in the top drawer, squeezed.
  {
    id: "duck",
    song: "Duck and Run",
    artist: "3 Doors Down",
    rarity: "Common",
    how: "Squeezed the rubber duck in the drawer.",
  },
  // The tree shaken in the holidays, or a fish made to jump in the aquarium
  // the rest of the year.
  {
    id: "shake",
    song: "Shake It Off",
    artist: "Taylor Swift",
    rarity: "Common",
    how: "Shook the Christmas tree or made a fish jump.",
  },
  // The clock's hands spun round twelve hours.
  {
    id: "time",
    song: "Time",
    artist: "Pink Floyd",
    rarity: "Common",
    how: "Spun the clock round twelve hours.",
  },
  // Two minutes without a move: the music stops and the lights go down.
  {
    id: "silence",
    song: "The Sound of Silence",
    artist: "Simon & Garfunkel",
    rarity: "Rare",
    how: "Stayed still for two minutes, until the lights went down.",
  },
  // The duck squeezed ten times in a row, each soon after the last.
  {
    id: "pressure",
    song: "Under Pressure",
    artist: "Queen",
    rarity: "Uncommon",
    how: "Squeezed the duck ten times in a row.",
  },
  // Half the clues in watchlist.xls matched to their movie, rounded up.
  {
    id: "halfway",
    song: "One Step Closer",
    artist: "Linkin Park",
    rarity: "Rare",
    how: "Matched half the clues in watchlist.xls.",
  },
  // Every clue in watchlist.xls matched to its movie.
  {
    id: "movies",
    song: "(I've Had) The Time of My Life",
    artist: "Bill Medley & Jennifer Warnes",
    rarity: "Epic",
    how: "Matched every clue in watchlist.xls.",
  },
  // The last one: every song in playlist.xls matched to its artist.
  {
    id: "playlist",
    song: "The Final Countdown",
    artist: "Europe",
    rarity: "Epic",
    how: "Matched every song in playlist.xls to its artist.",
  },
];

// The songs playlist.xls asks about: every egg but its own.
export const PLAYLIST = EGGS.filter((egg) => egg.id !== "playlist");

export const eggById = Object.fromEntries(EGGS.map((egg) => [egg.id, egg]));

export const CHAPTERS = [1, 2, 3, 4];
export const PROJECTS = ["project-1", "project-2", "project-3", "project-4"];
