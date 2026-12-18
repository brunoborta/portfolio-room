import { useEffect, useState } from "react";
import { keyframes, styled } from "styled-components";
import { VAULT } from "./vault";
import { useVaultCard } from "./vaultCard";
import { Close, Number, Paragraph, Title } from "./cardParts";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";
import { usesMouse } from "../utils/pointer";

// The room's zoom-in after the entrance; the first card waits it out.
const AFTER_ENTRANCE = "1.6s";

// Above the monitors' screens (drei layers them from 30 to 40, and they sweep
// across the page while the camera flies back to the room), below the
// theme switch (50) and the cursor.
const LAYER = 42;

// Chapter 1's text, floating over the room like the old scroll's cards. It
// slides in from the left once the room has come in; closing it (its button, Escape, or the camera leaving) slides it back
// out and leaves a tab at the side, which opens it again in the room.
export default function ChapterCard() {
  const open = useVaultCard((s) => s.open);
  const seen = useVaultCard((s) => s.seen);
  const show = useVaultCard((s) => s.show);
  const close = useVaultCard((s) => s.close);
  const reopen = useVaultCard((s) => s.reopen);
  // Only the intro's opening waits for the room; reopening is immediate.
  const instant = useVaultCard((s) => s.instant);
  // On touch screens the chapter bar's 1 does the tab's job.
  const [withTab] = useState(usesMouse);
  const introCompleted = useIntro((s) => s.introCompleted);
  // On screen: open, or still sliding out.
  const [shown, setShown] = useState(false);
  if (open && !shown) setShown(true);
  const leaving = !open && shown;

  useEffect(() => {
    if (introCompleted && !useVaultCard.getState().seen) show();
  }, [introCompleted, show]);

  useEffect(() => {
    if (!open) return;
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

  if (!shown) {
    if (!seen || !withTab) return null;
    return (
      <Tab
        type="button"
        aria-label={VAULT.title}
        onClick={() => {
          // Back to the room first: the card closes when the view changes.
          useCameraView.getState().setView("room");
          reopen();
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
      $late={!instant}
      onAnimationEnd={() => leaving && setShown(false)}
    >
      <Number aria-hidden="true">1</Number>
      <Title id="chapter-title">{VAULT.title}</Title>
      {VAULT.paragraphs.map((text, index) => (
        <Paragraph key={index}>{text}</Paragraph>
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

  /* On a phone the card takes the width, with a margin on both sides. */
  @media (width <= 600px) {
    left: 1rem;
    width: calc(100% - 2rem);
    padding: 1.75rem;
  }

  /* Still an animation, so the tab still takes over when it ends. */
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
    animation-delay: 0s;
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
