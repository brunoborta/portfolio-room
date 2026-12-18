import { useEffect, useRef, useState } from "react";
import { styled } from "styled-components";
import { ringState, useCursorTarget } from "./cursorTarget";
import { cornerRadii, shapeAround } from "./ring";
import { usesMouse } from "../utils/pointer";

const BALL = 6;
// The ball over what zooms in (a monitor) or back out (around it).
const ZOOM = 14;
const GAP = 0;
// What the cursor wraps on the page, outside the 3D room.
const CLICKABLE = 'button, a[href], [role="button"], select, label';
// Where the normal cursor comes back: the monitors' screens, when in use.
const NATIVE = "[data-native-cursor]";
// Where a click zooms: data-zoom="in" or "out".
const ZOOMS = "[data-zoom]";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const circle = ({ x, y, radius }) => ({
  x,
  y,
  width: radius * 2,
  height: radius * 2,
  radii: [radius, radius, radius, radius],
});

// An element can ask for room around it: data-cursor-gap="4" (pixels).
function outline(element) {
  const rect = element.getBoundingClientRect();
  const gap = Number(element.dataset.cursorGap) || GAP;
  return shapeAround(rect, cornerRadii(getComputedStyle(element), rect), gap);
}

// The custom cursor: a ball that trails the mouse and wraps whatever there
// is to click. In the 3D room it grows into a ring around the object, with
// the object's chapter of the story inside; on the page it takes the shape
// of the button under it. Over what zooms (a monitor, the space around it)
// it is a bigger ball with a + or a -: an outline would sit crooked on the
// leaning monitors. Off on touch screens, and on the monitors' screens in
// use the normal cursor comes back.
export default function Cursor() {
  const [enabled] = useState(usesMouse);
  const target = useCursorTarget((s) => s.target);
  // The page's button under the mouse, if any.
  const [button, setButton] = useState(null);
  // "in" or "out" over what zooms, else null.
  const [zoom, setZoom] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add("ball-cursor");
    const ease = reducedMotion() ? 1 : 0.22;
    const mouse = {
      x: -100,
      y: -100,
      overRoom: false,
      native: false,
      away: true,
      button: null,
      zoom: null,
    };
    const now = circle({ x: -100, y: -100, radius: BALL });

    const onMove = (event) => {
      const element = event.target instanceof Element ? event.target : null;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.away = false;
      mouse.overRoom = element instanceof HTMLCanvasElement;
      mouse.native = Boolean(element?.closest(NATIVE));
      const zooms = mouse.native
        ? null
        : (element?.closest(ZOOMS)?.dataset.zoom ?? null);
      if (zooms !== mouse.zoom) {
        mouse.zoom = zooms;
        setZoom(zooms);
      }
      const under =
        mouse.overRoom || mouse.native || zooms
          ? null
          : element?.closest(CLICKABLE);
      if (under !== mouse.button) {
        mouse.button = under ?? null;
        setButton(mouse.button);
      }
    };
    const onLeave = () => {
      mouse.away = true;
    };
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);

    let frame;
    const tick = () => {
      const to =
        ringState.valid && mouse.overRoom
          ? circle(ringState)
          : mouse.button?.isConnected
            ? outline(mouse.button)
            : circle({ ...mouse, radius: mouse.zoom ? ZOOM : BALL });
      now.x += (to.x - now.x) * ease;
      now.y += (to.y - now.y) * ease;
      now.width += (to.width - now.width) * ease;
      now.height += (to.height - now.height) * ease;
      now.radii = now.radii.map((r, i) => r + (to.radii[i] - r) * ease);
      const el = ref.current;
      if (el) {
        el.style.transform = `translate(${now.x - now.width / 2}px, ${now.y - now.height / 2}px)`;
        el.style.width = `${now.width}px`;
        el.style.height = `${now.height}px`;
        el.style.borderRadius = now.radii.map((r) => `${r}px`).join(" ");
        el.style.opacity = mouse.away || mouse.native ? 0 : 1;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.body.classList.remove("ball-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;
  const ringed = button || zoom ? null : target;
  const kind = zoom ? `zoom-${zoom}` : button || target ? "ring" : "ball";
  return (
    <Ball ref={ref} data-cursor={kind} aria-hidden="true">
      {ringed?.chapter != null && <Chapter>{ringed.chapter}</Chapter>}
      {zoom && <ZoomSign zoom={zoom} />}
    </Ball>
  );
}

const Ball = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  /* Above everything on the page, the switch and the cards included. */
  z-index: 1000;
  pointer-events: none;
  box-sizing: border-box;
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
  &[data-cursor^="zoom"] {
    color: var(--color-text);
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

// The ball with a + or a - cut out of it, so what is behind shows through.
function ZoomSign({ zoom }) {
  const id = `zoom-sign-${zoom}`;
  return (
    <svg viewBox="0 0 28 28" width="100%" height="100%">
      <mask id={id}>
        <rect width="28" height="28" fill="white" />
        <rect x="8" y="12.75" width="12" height="2.5" fill="black" />
        {zoom === "in" && (
          <rect x="12.75" y="8" width="2.5" height="12" fill="black" />
        )}
      </mask>
      <circle cx="14" cy="14" r="14" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}
