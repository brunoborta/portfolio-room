import { styled } from "styled-components";
import { useIntro } from "../hooks/useIntro";
import { useCameraView } from "../stores/cameraView";
import { EGGS } from "./eggs";
import { useEggs } from "./eggStore";

// How many easter eggs were found, in a corner of the room view only.
export default function EggCounter() {
  const found = useEggs((s) => s.found.length);
  const inRoom = useCameraView((s) => s.view === "room");
  const introCompleted = useIntro((s) => s.introCompleted);
  if (!inRoom || !introCompleted) return null;
  return (
    <Counter>
      Achievements: {found}/{EGGS.length}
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
  color: var(--color-text);
  opacity: 0.7;
  pointer-events: none;

  /* On touch screens the chapter bar takes the bottom: sit above it, in
     line with the name over the room. */
  @media not ((hover: hover) and (pointer: fine)) {
    left: 1rem;
    bottom: calc(5rem + env(safe-area-inset-bottom));
  }
`;
