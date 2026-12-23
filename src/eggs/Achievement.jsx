import { useEffect, useLayoutEffect, useRef } from "react";
import { useCameraView } from "../stores/cameraView";
import { keyframes, styled } from "styled-components";
import { chime } from "./chime";
import EggIcon from "./EggIcon";
import { eggById } from "./eggs";
import { useEggs } from "./eggStore";

// The easter eggs found, as game achievements, like Steam's: each rises in
// the bottom-right corner with a chime, stays a moment and sinks back. Found
// together, they stack, the newest on top; when one leaves, the ones above
// move down into its place. Seated at the monitor they rise inside BortaOS
// (`monitor`), anywhere else on the page (`page`).
export default function Achievement({ place = "page" }) {
  const queue = useEggs((s) => s.queue);
  const atMonitor = useCameraView((s) => s.view === "os");
  const here = (place === "monitor") === atMonitor;

  if (!queue.length || !here) return null;
  return (
    <Stack $place={place}>
      {queue.toReversed().map((id) => (
        <Unlock key={id} id={id} />
      ))}
    </Stack>
  );
}

// One achievement: its card rises, stays and sinks; then its place in the
// stack closes, and only then is it done.
function Unlock({ id }) {
  const shown = useEggs((s) => s.shown);
  useEffect(() => {
    chime();
  }, []);

  // The picture stretches to the card's height; its width follows, so it
  // stays square when the name takes two lines. CSS can't: the text's width
  // depends on the picture's. A wider picture can push the text to another
  // line, so it measures again until it settles.
  const picture = useRef(null);
  useLayoutEffect(() => {
    const el = picture.current;
    el.style.width = "";
    for (let i = 0; i < 3 && el.offsetWidth !== el.offsetHeight; i++) {
      el.style.width = `${el.offsetHeight}px`;
    }
  }, []);

  // The card's own animation ends inside the slot: only the slot's is its end.
  const done = (event) => {
    if (event.target === event.currentTarget) shown(id);
  };
  return (
    <Slot role="status" onAnimationEnd={done}>
      <Card>
        <Picture ref={picture}>
          <EggIcon id={id} />
        </Picture>
        <Text>
          <Unlocked>Achievement Unlocked!</Unlocked>
          <Name>{eggById[id].song}</Name>
        </Text>
      </Card>
    </Slot>
  );
}

// How far the picture's drawing sits inside its square, and the text from
// the card's top and bottom.
const INSET = "0.34em";

const RISE_AND_SINK = 4.5;

const riseAndSink = keyframes`
  0% { opacity: 0; transform: translateY(120%); }
  10%, 88% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(120%); }
`;

// The place a card left closes, so the ones above move down into it.
const close = keyframes`
  from { grid-template-rows: 1fr; }
  to { grid-template-rows: 0fr; }
`;

const Stack = styled.div`
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  z-index: 60;
  display: flex;
  flex-direction: column;
  /* Each card as wide as its own name, lined up on the right. */
  align-items: flex-end;
  max-width: calc(100% - 3rem);
  /* Every size below follows this one. */
  font-size: 0.8rem;
  pointer-events: none;

  ${({ $place }) =>
    $place === "monitor" &&
    `&& {
      position: absolute;
      right: 12px;
      bottom: 12px;
      max-width: calc(100% - 24px);
      z-index: 100000;
      font-size: 11px;
    }`}
`;

const Slot = styled.div`
  display: grid;
  grid-template-rows: 1fr;
  max-width: 100%;
  animation: ${close} 0.3s ease ${RISE_AND_SINK}s both;

  /* The gap to the card below is part of the place, so it closes too. */
  & > * {
    min-height: 0;
    margin-top: 0.6em;
  }

  @media (prefers-reduced-motion: reduce) {
    animation-timing-function: steps(1, end);
  }
`;

const Card = styled.div`
  display: flex;
  gap: 0.7em;
  /* As wide as the name on one line, never narrower than 17em. Only a
     screen too narrow for it makes the name take two lines. */
  width: max-content;
  min-width: min(17em, 100%);
  max-width: 100%;
  padding: 0.55em;
  background: linear-gradient(135deg, #1e2533, #2a3347);
  border: 1px solid #3d4a63;
  border-radius: 0.4rem;
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.35);
  color: #e6ebf5;
  animation: ${riseAndSink} ${RISE_AND_SINK}s cubic-bezier(0.2, 0.8, 0.2, 1)
    both;

  @media (prefers-reduced-motion: reduce) {
    animation-timing-function: steps(1, end);
  }
`;

const Picture = styled.div`
  flex: none;
  display: grid;
  place-items: center;
  /* As tall as the card, and as wide (see the layout effect above). */
  align-self: stretch;
  width: 3.4em;
  min-height: 3.4em;
  background: #11151f;
  border-radius: 0.25rem;

  /* The drawing keeps a margin inside the square, the same as the text's
     (INSET), so the text lines up with the drawing's top and bottom. */
  svg {
    width: calc(100% - 2 * ${INSET});
    height: calc(100% - 2 * ${INSET});
  }
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  /* Lined up with the picture's top and bottom edges, and never closer
     to each other than the gap, when the name takes two lines. */
  justify-content: space-between;
  gap: 0.3em;
  padding: ${INSET} 0;
  min-width: 0;

  /* The lines' own spacing would push the text off the picture's edges. */
  & > * {
    text-box: trim-both cap alphabetic;
  }
`;

const Unlocked = styled.span`
  font-size: 0.8em;
  line-height: 1;
  letter-spacing: 0.04em;
  color: #9fb3d1;
`;

const Name = styled.strong`
  font-size: 1em;
  line-height: 1.2;
`;
