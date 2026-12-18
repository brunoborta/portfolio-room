import { describe, expect, it } from "vitest";
import { createGame, step, turn } from "./snakeLogic";

// Deterministic rng: cycles through the given values.
const sequence = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

const game = (overrides = {}) => ({
  cols: 10,
  rows: 10,
  snake: [
    { x: 4, y: 5 },
    { x: 3, y: 5 },
    { x: 2, y: 5 },
  ],
  dir: "right",
  food: { x: 9, y: 9 },
  score: 0,
  over: false,
  rng: Math.random,
  ...overrides,
});

describe("snakeLogic", () => {
  it("starts with a snake, food off the snake and no score", () => {
    const state = createGame({ cols: 12, rows: 8, rng: sequence(0) });
    expect(state.snake.length).toBeGreaterThan(1);
    expect(state.score).toBe(0);
    expect(state.over).toBe(false);
    const onSnake = state.snake.some(
      (c) => c.x === state.food.x && c.y === state.food.y
    );
    expect(onSnake).toBe(false);
  });

  it("moves the head one cell in its direction", () => {
    const next = step(game());
    expect(next.snake[0]).toEqual({ x: 5, y: 5 });
    expect(next.snake).toHaveLength(3);
  });

  it("ignores a turn straight back into itself", () => {
    expect(turn(game(), "left").dir).toBe("right");
    expect(turn(game(), "up").dir).toBe("up");
  });

  it("ignores a quick turn that would reverse before the next step", () => {
    const state = turn(game(), "up");
    expect(turn(state, "left").dir).toBe("up");
  });

  it("grows and scores when it eats", () => {
    const next = step(game({ food: { x: 5, y: 5 } }));
    expect(next.snake).toHaveLength(4);
    expect(next.score).toBe(1);
  });

  it("ends when it hits a wall", () => {
    const next = step(
      game({
        snake: [
          { x: 9, y: 5 },
          { x: 8, y: 5 },
        ],
        dir: "right",
      })
    );
    expect(next.over).toBe(true);
  });

  it("ends when it hits itself", () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 4, y: 5 },
      { x: 4, y: 4 },
    ];
    const next = step(game({ snake, dir: "left" }));
    expect(next.over).toBe(true);
  });

  it("can move into the cell the tail is leaving", () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 4, y: 5 },
    ];
    const next = step(game({ snake, dir: "left" }));
    expect(next.over).toBe(false);
  });

  it("never spawns food on the snake", () => {
    // rng 0 would pick the first free cell's index 0: (0, 0) is the snake.
    const snake = [
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ];
    const next = step(
      game({ cols: 3, rows: 1, snake, dir: "right", food: { x: 2, y: 0 } })
    );
    // Ate the food and filled the row: nowhere left, the game is won/over.
    expect(next.score).toBe(1);
    for (let n = 0; n < 20; n++) {
      const fresh = step(
        game({
          cols: 4,
          rows: 1,
          snake,
          dir: "right",
          food: { x: 2, y: 0 },
          rng: sequence(n / 20),
        })
      );
      const onSnake = fresh.snake.some(
        (c) => c.x === fresh.food.x && c.y === fresh.food.y
      );
      expect(onSnake).toBe(false);
    }
  });

  it("does nothing once the game is over", () => {
    const over = game({ over: true });
    expect(step(over)).toBe(over);
  });
});
