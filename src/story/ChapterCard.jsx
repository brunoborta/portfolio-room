import { useEffect } from "react";
import { keyframes, styled } from "styled-components";
import { CHAPTERS, useChapter } from "./chapters";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";

// The open chapter's text, floating over the room like the old scroll's
// cards. The first chapter opens when the room appears; closing it (its
// button, Escape, or the camera leaving) tucks it into a tab at the side,
// which opens it again.
export default function ChapterCard() {
  const open = useChapter((s) => s.open);
  const seen = useChapter((s) => s.seen);
  const close = useChapter((s) => s.close);
  const openChapter = useChapter((s) => s.openChapter);
  const introCompleted = useIntro((s) => s.introCompleted);
  const chapter = CHAPTERS[open];

  useEffect(() => {
    if (introCompleted && !useChapter.getState().seen) openChapter(1);
  }, [introCompleted, openChapter]);

  useEffect(() => {
    if (!chapter) return;
    const onKey = (event) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const unsubscribe = useCameraView.subscribe((state, previous) => {
      if (state.view !== previous.view) close();
    });
    return () => {
      window.removeEventListener("keydown", onKey);
      unsubscribe();
    };
  }, [chapter, close]);

  if (!chapter) {
    if (!seen) return null;
    return (
      <Tab
        type="button"
        aria-label={CHAPTERS[1].title}
        onClick={() => openChapter(1)}
      >
        1
      </Tab>
    );
  }
  return (
    <Card role="dialog" aria-labelledby="chapter-title" key={open}>
      <Number aria-hidden="true">{open}</Number>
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

const rise = keyframes`
  from { opacity: 0; transform: translateY(calc(-50% + 1.5rem)); }
  to { opacity: 1; transform: translateY(-50%); }
`;

const Card = styled.section`
  position: fixed;
  top: 50%;
  left: 4rem;
  transform: translateY(-50%);
  /* Above the canvas and the page text, below the cursor. */
  z-index: 40;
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
  animation: ${rise} 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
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
  z-index: 40;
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

  &:hover,
  &:focus-visible {
    width: 3rem;
  }
`;
