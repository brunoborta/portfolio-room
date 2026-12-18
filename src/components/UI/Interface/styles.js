import styled from "styled-components";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  /* Over the canvas, under the navigation and the exit backdrop. */
  z-index: 5;
  pointer-events: none;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  transition: opacity 0.4s ease;
`;

export const Comment = styled.p`
  position: absolute;
  left: 4rem;
  bottom: 2.5rem;
  margin: 0;
  font-size: 0.7rem;
  color: var(--color-text-muted);
  transition: all var(--time-animation-theme) ease;
`;

export const Hint = styled.p`
  position: absolute;
  right: 4rem;
  bottom: 2.5rem;
  margin: 0;
  font-size: 0.95rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  transition: color var(--time-animation-theme) ease;
`;

export const SectionFull = styled.section`
  position: relative;
  width: 100%;
  height: 100dvh;
`;
