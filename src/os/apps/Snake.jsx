import { useEffect, useRef, useState } from "react";
import { findEgg } from "../../eggs/eggStore";
import styled from "styled-components";
import { useCameraView } from "../../stores/cameraView";
import { palette, pixelFont } from "../retro";
import { createGame, step, turn } from "./snakeLogic";

const COLS = 20;
const ROWS = 18;
const CELL = 16;
const TICK_MS = 120;
// More than this many points finds the snake easter egg.
const SNAKE_EGG_SCORE = 30;

const KEYS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  background: ${palette.dark};
  color: #7bd36b;
  font: 400 16px ${pixelFont};

  p {
    margin: 4px 0;
  }

  canvas {
    image-rendering: pixelated;
  }
`;

function draw(canvas, game) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#111118";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (game.food) {
    ctx.fillStyle = "#E8463A";
    ctx.fillRect(
      game.food.x * CELL + 2,
      game.food.y * CELL + 2,
      CELL - 4,
      CELL - 4
    );
  }
  game.snake.forEach((part, i) => {
    ctx.fillStyle = i === 0 ? "#B4F0A8" : "#7BD36B";
    ctx.fillRect(part.x * CELL + 1, part.y * CELL + 1, CELL - 2, CELL - 2);
  });
}

// Arrow keys steer and R restarts, only while this window is in front and
// the visitor is using the OS. Handled keys never reach the page.
const Snake = ({ focused }) => {
  const canvasRef = useRef(null);
  const [game, setGame] = useState(() =>
    createGame({ cols: COLS, rows: ROWS })
  );
  const [started, setStarted] = useState(false);
  const usingOs = useCameraView((s) => s.view === "os");
  const playing = started && focused && usingOs && !game.over;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setGame(step), TICK_MS);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (!focused || !usingOs) return;
    const onKeyDown = (event) => {
      if (KEYS[event.key]) {
        event.preventDefault();
        setStarted(true);
        setGame((g) => turn(g, KEYS[event.key]));
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        setStarted(false);
        setGame(createGame({ cols: COLS, rows: ROWS }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focused, usingOs]);

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, game);
  }, [game]);

  useEffect(() => {
    if (game.score > SNAKE_EGG_SCORE) findEgg("snake");
  }, [game.score]);

  return (
    <Layout>
      <p>
        {started ? `Score: ${game.score}` : "Press an arrow key to start"}
        {game.over ? " · Game over! Press R" : ""}
      </p>
      <canvas ref={canvasRef} width={COLS * CELL} height={ROWS * CELL} />
    </Layout>
  );
};

export default Snake;
