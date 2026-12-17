// Pure snake rules: every function takes a state and returns a new one.

const DELTAS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

const same = (a, b) => a.x === b.x && a.y === b.y;

function placeFood(snake, cols, rows, rng) {
  const free = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = { x, y };
      if (!snake.some((part) => same(part, cell))) free.push(cell);
    }
  }
  if (free.length === 0) return null;
  return free[Math.min(Math.floor(rng() * free.length), free.length - 1)];
}

export function createGame({ cols, rows, rng = Math.random }) {
  const y = Math.floor(rows / 2);
  const snake = [
    { x: 3, y },
    { x: 2, y },
    { x: 1, y },
  ];
  return {
    cols,
    rows,
    rng,
    snake,
    dir: "right",
    moved: "right",
    food: placeFood(snake, cols, rows, rng),
    score: 0,
    over: false,
  };
}

// Compare with the direction of the last step, not the last turn, so two
// quick turns between ticks cannot fold the snake back onto its neck.
export function turn(state, dir) {
  const moved = state.moved ?? state.dir;
  if (!DELTAS[dir] || dir === OPPOSITE[moved]) return state;
  return { ...state, moved, dir };
}

export function step(state) {
  if (state.over) return state;
  const { cols, rows, snake, dir, food, rng } = state;
  const delta = DELTAS[dir];
  const head = { x: snake[0].x + delta.x, y: snake[0].y + delta.y };

  const eats = food && same(head, food);
  // The tail moves away this tick unless the snake grows.
  const body = eats ? snake : snake.slice(0, -1);
  const hitsWall = head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
  if (hitsWall || body.some((part) => same(part, head))) {
    return { ...state, over: true };
  }

  const next = [head, ...body];
  if (!eats) return { ...state, snake: next, moved: dir };

  const nextFood = placeFood(next, cols, rows, rng);
  return {
    ...state,
    snake: next,
    moved: dir,
    food: nextFood,
    score: state.score + 1,
    over: nextFood === null,
  };
}
