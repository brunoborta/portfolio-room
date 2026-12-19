import { useState } from "react";
import { styled } from "styled-components";
import { useVaultCard } from "./vaultCard";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";
import { useOsStore } from "../os/osStore";
import { usesMouse } from "../utils/pointer";
import { openContact } from "./contact";

const setView = (view) => useCameraView.getState().setView(view);

// What each number does: the same as tapping its object in the room. On
// touch screens chapter 2 is the Cristo alone, and chapter 3 the phone on
// the desk, not the monitors, each with its card (TouchChapterCard).
const GO = {
  1: () => {
    // Back to the room first: the card closes when the view changes.
    setView("room");
    useVaultCard.getState().reopen();
  },
  2: () => setView("cristo"),
  3: () => setView("phone"),
  4: openContact,
};

function currentChapter({ view, vaultOpen, contactOpen }) {
  if (vaultOpen) return 1;
  if (view === "phoneOs" && contactOpen) return 4;
  if (view === "cristo") return 2;
  if (view === "phone" || view === "phoneOs") return 3;
  return null;
}

// On touch screens there is no hover to find the chapters' objects, so a
// bar at the bottom takes you to each of them.
export default function ChapterBar() {
  const [touch] = useState(() => !usesMouse());
  const introCompleted = useIntro((s) => s.introCompleted);
  const view = useCameraView((s) => s.view);
  const vaultOpen = useVaultCard((s) => s.open);
  const contactOpen = useOsStore((s) =>
    s.windows.some((w) => w.entryId === "contact-me")
  );
  if (!touch || !introCompleted) return null;

  const current = currentChapter({ view, vaultOpen, contactOpen });
  return (
    <Bar aria-label="Chapters">
      {[1, 2, 3, 4].map((n) => (
        <Number
          key={n}
          type="button"
          aria-label={`Chapter ${n}`}
          aria-current={n === current ? "step" : undefined}
          onClick={GO[n]}
        >
          {n}
        </Number>
      ))}
    </Bar>
  );
}

const Bar = styled.nav`
  position: fixed;
  left: 50%;
  bottom: calc(1rem + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  /* Above the vault card (42), below the theme switch (50). */
  z-index: 43;
  display: flex;
  gap: 0.5rem;
  padding: 0.4rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
`;

const Number = styled.button`
  width: 2.75rem;
  height: 2.75rem;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--color-text);
  font-weight: 700;
  font-size: 1.1rem;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  &[aria-current="step"] {
    background-color: var(--color-text);
    color: var(--color-surface);
  }
`;
