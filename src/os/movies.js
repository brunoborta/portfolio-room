// The riddles in Photos' hidden movies folder: a still from a movie, named
// after a clue to it. watchlist.xls asks for the movie of each clue.
//   clue   the picture's name, without .jpg, and its row in watchlist.xls
//   movie  the answer, as the dropdown offers it
export const RIDDLES = [
  { clue: "scratch", movie: "Monty Python and the Holy Grail" },
  { clue: "oh-hi-mark", movie: "The Room" },
  { clue: "singing-in-the-rain", movie: "A Clockwork Orange" },
  { clue: "rosebud", movie: "Citizen Kane" },
  { clue: "28-06-42-12", movie: "Donnie Darko" },
  { clue: "zed-is-dead", movie: "Pulp Fiction" },
  { clue: "not-my-tempo", movie: "Whiplash" },
  { clue: "life", movie: "Forrest Gump" },
  { clue: "tied-the-room", movie: "The Big Lebowski" },
  { clue: "the-list", movie: "Atomic Blonde" },
];

// Every movie, in alphabetical order: watchlist.xls's dropdown.
export const MOVIES = RIDDLES.map((r) => r.movie).sort();
