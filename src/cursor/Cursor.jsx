import { useEffect, useRef, useState } from "react";
import { styled } from "styled-components";
import { ringState, useCursorTarget } from "./cursorTarget";

const BALL = 6;

const usesMouse = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The custom cursor: a ball that trails the mouse over the 3D room and grows
// into a ring around whatever there is clickable, with the object's chapter
// of the story inside. Off on touch screens, and away from the room (page
// UI, the monitors' screens) the normal cursor comes back.
export default function Cursor() {
  const [enabled] = useState(usesMouse);
  const target = useCursorTarget((s) => s.target);
  const ref = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add("ball-cursor");
    const ease = reducedMotion() ? 1 : 0.22;
    const mouse = { x: -100, y: -100, overRoom: false };
    const now = { x: -100, y: -100, radius: BALL };

    const onMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.overRoom = event.target instanceof HTMLCanvasElement;
    };
    window.addEventListener("pointermove", onMove);

    let frame;
    const tick = () => {
      const ring = ringState.valid && mouse.overRoom;
      const to = ring ? ringState : { ...mouse, radius: BALL };
      now.x += (to.x - now.x) * ease;
      now.y += (to.y - now.y) * ease;
      now.radius += (to.radius - now.radius) * ease;
      const el = ref.current;
      if (el) {
        el.style.transform = `translate(${now.x - now.radius}px, ${now.y - now.radius}px)`;
        el.style.width = el.style.height = `${now.radius * 2}px`;
        el.style.opacity = mouse.overRoom ? 1 : 0;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.body.classList.remove("ball-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <Ball ref={ref} data-cursor={target ? "ring" : "ball"} aria-hidden="true">
      {target?.chapter != null && <Chapter>{target.chapter}</Chapter>}
    </Ball>
  );
}

const Ball = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  /* Above the canvas and the page text, below the switch and the nav. */
  z-index: 45;
  pointer-events: none;
  box-sizing: border-box;
  border-radius: 50%;
  opacity: 0;
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    opacity 0.2s ease;

  &[data-cursor="ball"] {
    background-color: var(--color-text);
    border: 2px solid var(--color-text);
  }
  &[data-cursor="ring"] {
    background-color: transparent;
    border: 2px solid var(--color-text);
  }
`;

// The chapter sits on the ring's edge, up and to the right, so it never
// covers the object.
const Chapter = styled.span`
  position: absolute;
  top: 14.6%;
  right: 14.6%;
  transform: translate(50%, -50%);
  display: grid;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background-color: var(--color-text);
  color: var(--color-surface);
  font-weight: 700;
  font-size: 0.9rem;
`;
