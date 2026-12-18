import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { keyframes, styled } from "styled-components";
import { developerJourney, twoWorlds } from "../content/about";
import { useCameraView } from "../stores/cameraView";
import { usesMouse } from "../utils/pointer";
import { Close, Number, Paragraph, Title } from "./cardParts";
import { scrollThumb } from "./scrollThumb";

// On touch screens the monitors are too small to read: chapters 2 and 3
// are told in a card instead, at the phone on the desk and at the Cristo.
const CHAPTERS = {
  phone: {
    number: 2,
    ...developerJourney,
    call: "Tap my phone to look around.",
  },
  cristo: { number: 3, ...twoWorlds },
};

// The camera's flight to the place takes 1.2s; the card comes in as it
// lands.
const AFTER_FLIGHT = "1s";

// Above the 3D scene's screens, below the chapter bar (43), so the numbers
// stay reachable.
const LAYER = 42;

export default function TouchChapterCard() {
  const [touch] = useState(() => !usesMouse());
  const view = useCameraView((s) => s.view);
  // The chapter on screen (still sliding out after the view changed), and
  // which one was closed with its button: it opens again the next time.
  const [shown, setShown] = useState(null);
  const [closed, setClosed] = useState(null);
  const [lastView, setLastView] = useState(view);
  if (view !== lastView) {
    setLastView(view);
    setClosed(null);
  }

  const current = touch && closed !== view ? CHAPTERS[view] : undefined;
  if (current && shown !== view) setShown(view);
  if (!shown) return null;

  const leaving = shown !== view || closed === view;
  return (
    <Card
      role="dialog"
      aria-labelledby="touch-chapter-title"
      $leaving={leaving}
      onAnimationEnd={() => leaving && setShown(null)}
    >
      <ChapterText key={shown} chapter={CHAPTERS[shown]} />
      <Close type="button" aria-label="Close" onClick={() => setClosed(view)}>
        ×
      </Close>
    </Card>
  );
}

// The text scrolls inside the card. Phones hide their own scrollbar, so
// the card draws one that is always there while more text is below, and
// fades the text out at the bottom until the end is reached.
function ChapterText({ chapter }) {
  const scroller = useRef(null);
  const track = useRef(null);
  const [thumb, setThumb] = useState(null);
  const measure = useCallback(() => {
    if (!scroller.current || !track.current) return;
    setThumb(scrollThumb(scroller.current, track.current.clientHeight));
  }, []);
  useLayoutEffect(measure, [measure]);

  return (
    <>
      <Scroller
        ref={scroller}
        onScroll={measure}
        $faded={thumb && !thumb.atEnd}
      >
        <Number aria-hidden="true">{chapter.number}</Number>
        <Title id="touch-chapter-title">{chapter.title}</Title>
        {chapter.paragraphs.map((text) => (
          <Paragraph key={text}>{text}</Paragraph>
        ))}
        {chapter.call && (
          <Paragraph>
            <strong>{chapter.call}</strong>
          </Paragraph>
        )}
      </Scroller>
      <Track ref={track} aria-hidden="true" $shown={Boolean(thumb)}>
        {thumb && <Thumb style={{ height: thumb.height, top: thumb.top }} />}
      </Track>
    </>
  );
}

const slideUp = keyframes`
  from { opacity: 0; transform: translate(-50%, 2rem); }
  to { opacity: 1; transform: translate(-50%, 0); }
`;

const slideDown = keyframes`
  from { opacity: 1; transform: translate(-50%, 0); }
  to { opacity: 0; transform: translate(-50%, 2rem); }
`;

// At the bottom, over the chapter bar: the camera raises the phone and the
// Cristo into the top of the screen (src/three/placePoses.js).
const Card = styled.section`
  position: fixed;
  left: 50%;
  bottom: calc(5rem + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: ${LAYER};
  width: min(32rem, calc(100% - 2rem));
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  border-radius: 1.5rem;
  box-shadow: 0 1.5rem 3rem rgba(21, 24, 51, 0.12);
  animation: ${({ $leaving }) => ($leaving ? slideDown : slideUp)}
    ${({ $leaving }) => ($leaving ? "0.3s" : "0.5s")} ease-out
    ${({ $leaving }) => ($leaving ? "0s" : AFTER_FLIGHT)} both;

  /* The text scrolls under it. */
  ${Close} {
    background-color: var(--color-surface);
  }

  ${Title} {
    font-size: 1.6rem;
    padding-right: 2rem;
  }

  ${Paragraph} {
    font-size: 0.95rem;
    line-height: 1.55;
  }

  /* Still an animation, so leaving still ends. */
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
    animation-delay: 0s;
  }
`;

const Scroller = styled.div`
  max-height: 40dvh;
  overflow-y: auto;
  padding: 1.5rem 2rem 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  /* Its own scrollbar is the Track. */
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  /* More below: the text fades out at the bottom. */
  ${({ $faded }) =>
    $faded &&
    `
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent);
    mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent);
  `}
`;

const Track = styled.div`
  position: absolute;
  top: 3.5rem;
  bottom: 1.25rem;
  right: 0.75rem;
  width: 4px;
  border-radius: 2px;
  background-color: var(--color-border);
  visibility: ${({ $shown }) => ($shown ? "visible" : "hidden")};
  pointer-events: none;
`;

const Thumb = styled.div`
  position: absolute;
  left: 0;
  width: 100%;
  border-radius: 2px;
  background-color: var(--color-text);
`;
