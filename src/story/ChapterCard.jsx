import { useEffect, useState } from "react";
import { keyframes, styled } from "styled-components";
import { CHAPTERS, useChapter } from "./chapters";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";

// The room's zoom-in after the entrance; the first card waits it out.
const AFTER_ENTRANCE = "1.6s";

// Above the monitors' screens (drei layers them from 30 to 40, and they sweep
// across the page while the camera flies back to the room), below the
// cursor (45) and the theme switch (50).
const LAYER = 42;

// The open chapter's text, floating over the room like the old scroll's
// cards. The first chapter slides in from the left once the room has come
// in; closing it (its button, Escape, or the camera leaving) slides it back
// out and leaves a tab at the side, which opens it again in the room.
export default function ChapterCard() {
  const open = useChapter((s) => s.open);
  const seen = useChapter((s) => s.seen);
  const close = useChapter((s) => s.close);
  const openChapter = useChapter((s) => s.openChapter);
  const introCompleted = useIntro((s) => s.introCompleted);
  // The chapter on screen: the open one, or the one still sliding out.
  const [shown, setShown] = useState(null);
  // Only the intro's opening waits for the room; the tab's is immediate.
  const [reopened, setReopened] = useState(false);
  if (open != null && open !== shown) setShown(open);
  const leaving = open == null && shown != null;
  const chapter = CHAPTERS[open ?? shown];

  useEffect(() => {
    if (introCompleted && !useChapter.getState().seen) openChapter(1);
  }, [introCompleted, openChapter]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (event) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const unsubscribe = useCameraView.subscribe((state, previous) => {
      if (state.view !== previous.view) close();
    });
    return () => {
      window.removeEventListener("keydown", onKey);
      unsubscribe();
    };
  }, [open, close]);

  if (!chapter) {
    if (!seen) return null;
    return (
      <Tab
        type="button"
        aria-label={CHAPTERS[1].title}
        onClick={() => {
          setReopened(true);
          // Back to the room first: the card closes when the view changes.
          useCameraView.getState().setView("room");
          openChapter(1);
        }}
      >
        1
      </Tab>
    );
  }
  return (
    <Card
      role="dialog"
      aria-labelledby="chapter-title"
      $leaving={leaving}
      $late={!reopened}
      onAnimationEnd={() => leaving && setShown(null)}
    >
      <Number aria-hidden="true">{open ?? shown}</Number>
      <Title id="chapter-title">{chapter.title}</Title>
      {chapter.paragraphs.map((text) => (
        <Paragraph key={text}>{text}</Paragraph>
      ))}
      <Close type="button" aria-label="Close" onClick={close}>
        ×
      </Close>
    </Card>
  );
}

const slideIn = keyframes`
  from { opacity: 0; transform: translate(calc(-100% - 4rem), -50%); }
  to { opacity: 1; transform: translate(0, -50%); }
`;

const slideOut = keyframes`
  from { opacity: 1; transform: translate(0, -50%); }
  to { opacity: 0; transform: translate(calc(-100% - 4rem), -50%); }
`;

const tabIn = keyframes`
  from { transform: translate(-100%, -50%); }
  to { transform: translate(0, -50%); }
`;

const Card = styled.section`
  position: fixed;
  top: 50%;
  left: 4rem;
  transform: translateY(-50%);
  z-index: ${LAYER};
  width: min(30rem, calc(100% - 2rem));
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  border-radius: 1.5rem;
  box-shadow: 0 1.5rem 3rem rgba(21, 24, 51, 0.12);
  animation: ${({ $leaving }) => ($leaving ? slideOut : slideIn)}
    ${({ $leaving }) => ($leaving ? "0.45s" : "0.7s")}
    ${({ $leaving }) =>
      $leaving
        ? "cubic-bezier(0.5, 0, 0.75, 0)"
        : "cubic-bezier(0.2, 0.8, 0.2, 1)"}
    both;
  animation-delay: ${({ $late, $leaving }) =>
    $late && !$leaving ? AFTER_ENTRANCE : "0s"};

  /* Still an animation, so the tab still takes over when it ends. */
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
    animation-delay: 0s;
  }
`;

const Number = styled.span`
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: var(--color-text);
  color: var(--color-surface);
  font-weight: 700;
`;

const Title = styled.h3`
  font-size: 2.25rem;
  line-height: 1.15;
  color: var(--color-text);
`;

const Paragraph = styled.p`
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--color-text);
`;

const Close = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--color-text);
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: var(--color-surface);
  }
`;

const Tab = styled.button`
  position: fixed;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  z-index: ${LAYER};
  width: 2.5rem;
  height: 4rem;
  border: 1px solid var(--color-border);
  border-left: none;
  border-radius: 0 1rem 1rem 0;
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  color: var(--color-text);
  font-weight: 700;
  font-size: 1.1rem;
  cursor: pointer;
  transition: width 0.2s ease;
  animation: ${tabIn} 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  &:hover,
  &:focus-visible {
    width: 3rem;
  }
`;
