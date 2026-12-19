import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { keyframes, styled } from "styled-components";
import { useIntro } from "../hooks/useIntro";
import { useCameraView } from "../stores/cameraView";
import { EGGS } from "./eggs";
import { useEggs } from "./eggStore";

const SLIDE = 0.45;
const ROLL = 0.4;
const HOLD = 1.2;

// Off its screen's left edge, past the corner's margin.
const hiddenX = (el) => -(el.offsetLeft + el.offsetWidth + 8);

// Where the visitor is looking: BortaOS on the monitor, BortaOS full
// screen on a phone, or the page around the room.
const placeOf = (view) =>
  view === "os" ? "monitor" : view === "phoneOs" ? "phone" : "page";

// How many easter eggs were found. On the page it rests in a corner of the
// room view; there is one inside BortaOS too, on the monitor (`monitor`)
// and on the phone (`phone`). Only the one where the visitor is looking
// moves: when an egg is found it slides in from the left edge, rolls to
// the new count and slides back out, unless it was already resting in
// view, where it only rolls. The count follows the achievement on screen,
// so eggs found together roll it one at a time.
export default function EggCounter({ place = "page" }) {
  const target = useEggs(
    (s) => s.found.length - Math.max(0, s.queue.length - 1)
  );
  const view = useCameraView((s) => s.view);
  const introCompleted = useIntro((s) => s.introCompleted);
  const resting = place === "page" && view === "room" && introCompleted;
  const here = placeOf(view) === place;

  const ref = useRef(null);
  const motion = useRef(null);
  const [{ count, from }, setRoll] = useState({ count: target, from: null });
  const counted = useRef(target);

  const rollTo = (n) => {
    if (n === counted.current) return;
    setRoll({ count: n, from: counted.current });
    counted.current = n;
  };

  // Slides to x from wherever it is, in a time for the way left to go.
  const slide = (x, ease) => {
    const el = ref.current;
    const distance = Math.abs(gsap.getProperty(el, "x") - x);
    const full = Math.abs(hiddenX(el)) || 1;
    return { x, duration: SLIDE * Math.min(1, distance / full), ease };
  };

  useLayoutEffect(() => {
    if (!resting) gsap.set(ref.current, { x: hiddenX(ref.current) });
    return () => motion.current?.kill();
    // Only the first placement: the effects below move it from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // In and out of the room view.
  useEffect(() => {
    const el = ref.current;
    motion.current?.kill();
    motion.current = gsap.to(
      el,
      resting ? slide(0, "power2.out") : slide(hiddenX(el), "power2.in")
    );
    if (resting) rollTo(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resting]);

  // An egg found.
  useEffect(() => {
    if (target === counted.current) return;
    if (!introCompleted || resting || !here) {
      rollTo(target);
      return;
    }
    const el = ref.current;
    motion.current?.kill();
    motion.current = gsap
      .timeline()
      .to(el, slide(0, "power2.out"))
      .call(() => rollTo(target))
      .to(
        el,
        { x: hiddenX(el), duration: SLIDE, ease: "power2.in" },
        `+=${ROLL + HOLD}`
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return (
    <Counter
      ref={ref}
      data-testid={`egg-counter-${place}`}
      data-count={count}
      aria-hidden={!resting}
      $place={place}
    >
      Achievements:{" "}
      <Wheel>
        {from !== null && (
          <Out key={`out-${count}`} aria-hidden="true">
            {from}
          </Out>
        )}
        <In key={count} $rolling={from !== null}>
          {count}
        </In>
      </Wheel>
      /{EGGS.length}
    </Counter>
  );
}

const Counter = styled.p`
  position: fixed;
  left: 1.5rem;
  bottom: 1.25rem;
  z-index: 42;
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  opacity: 0.7;
  pointer-events: none;

  /* On touch screens the chapter bar takes the bottom: sit above it, in
     line with the name over the room. */
  @media not ((hover: hover) and (pointer: fine)) {
    left: 1rem;
    bottom: calc(5rem + env(safe-area-inset-bottom));
  }

  /* Inside BortaOS: in its screen's corner, above the windows, and clipped
     by the screen's edge as it slides out. The monitor's desktop is 1024
     px wide and shown smaller. */
  ${({ $place }) =>
    $place === "monitor" &&
    `
    && {
      position: absolute;
      left: 16px;
      bottom: 16px;
      z-index: 100000;
      font-size: 18px;
    }
  `}
  ${({ $place }) =>
    $place === "phone" &&
    `
    && {
      position: absolute;
      left: 12px;
      bottom: calc(12px + env(safe-area-inset-bottom));
      z-index: 10;
    }
  `}
`;

// One line tall: the old number leaves through the top as the new one
// rises from below, all its digits together.
const Wheel = styled.span`
  position: relative;
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
`;

const rise = keyframes`
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
`;

const leave = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(-100%); }
`;

const In = styled.span`
  display: inline-block;
  animation: ${({ $rolling }) => ($rolling ? rise : "none")} ${ROLL}s ease-out
    both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Out = styled.span`
  position: absolute;
  left: 0;
  top: 0;
  animation: ${leave} ${ROLL}s ease-out both;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;
