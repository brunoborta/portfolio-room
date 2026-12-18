import { keyframes, styled } from "styled-components";
import { LINKS } from "../content/links";
import { useCameraView } from "../stores/cameraView";
import { useIntro } from "../hooks/useIntro";
import { useTheme } from "../hooks/useTheme";
import { openContact } from "./contact";

const TAGLINE = "Creative developer. Part-time wizard, full-time debugger.";

// Room between a pill and the cursor wrapped around it, in pixels.
const CURSOR_GAP = 4;

// The site's name, big at the bottom and blended into the room it crosses,
// once the intro has told it; over it, quick links for whoever would rather
// not look around.
export default function SiteHeader() {
  const introCompleted = useIntro((s) => s.introCompleted);
  const inRoom = useCameraView((s) => s.view === "room");
  const isLight = useTheme((s) => s.isLight);
  if (!introCompleted || !inRoom) return null;

  return (
    <Header $blend={isLight ? "multiply" : "screen"}>
      <Name>Bruno Borta</Name>
      <Tagline>{TAGLINE}</Tagline>
      <Links aria-label="Quick links">
        {LINKS.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor-gap={CURSOR_GAP}
          >
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={openContact}
          data-cursor-gap={CURSOR_GAP}
        >
          Contact me
        </button>
      </Links>
    </Header>
  );
}

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(0.5rem); }
  to { opacity: 1; transform: none; }
`;

// Bottom left, over the achievements count, which on touch screens sits
// over the chapter bar. The whole block blends into the room it crosses
// (fixed, it is its own layer: the blend must be set on it, not inside).
const TOUCH = "@media not ((hover: hover) and (pointer: fine))";

const Header = styled.header`
  position: fixed;
  left: 1.5rem;
  right: 1rem;
  bottom: 3.25rem;
  z-index: 41;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  color: var(--color-text);
  mix-blend-mode: ${({ $blend }) => $blend};
  /* The room under it stays clickable; the pills take their clicks. */
  pointer-events: none;
  animation: ${fadeIn} 0.6s ease-out both;

  ${TOUCH} {
    left: 1rem;
    bottom: calc(6.75rem + env(safe-area-inset-bottom));
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Name = styled.h1`
  margin: 0;
  font: 700 clamp(3rem, 12vw, 7rem) / 0.9 var(--font-display);
  letter-spacing: -0.02em;
  white-space: nowrap;
`;

const Tagline = styled.p`
  margin: 0;
  font-size: clamp(1rem, 1.4vw, 1.25rem);
  font-weight: 600;
  color: var(--color-text-muted);
`;

const Links = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  pointer-events: auto;

  /* Rounded pills, links and the button alike. */
  a,
  button {
    padding: 0.35rem 0.85rem;
    border: 1px solid var(--color-border);
    border-radius: 999px;
    background-color: var(--color-surface);
    font: 600 0.9rem var(--font-body);
    line-height: 1.2;
    color: var(--color-text);
    text-decoration: none;
    cursor: pointer;
    transition: border-color 0.2s;
  }

  a:hover,
  button:hover,
  a:focus-visible,
  button:focus-visible {
    border-color: var(--color-text);
  }
`;
