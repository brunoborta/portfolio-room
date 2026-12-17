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

export const Title = styled.h1`
  font-size: 8rem;
  color: var(--color-text);
  transition: all var(--time-animation-theme) ease;
`;

export const BigAsTitle = styled.h2`
  font-size: 8rem;
  color: var(--color-text);
  transition: all var(--time-animation-theme) ease;
`;

export const Subtitle = styled.h3`
  font-size: 3rem;
  color: var(--color-text);
  transition: all var(--time-animation-theme) ease;
`;

export const Comment = styled.p`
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
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr auto;
  width: 100%;
  height: 100dvh;
  padding: 0 4rem;
  box-sizing: border-box;
`;

export const TitleWrapper = styled.div`
  grid-row: 2;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
`;

export const PortfolioWrapper = styled.div`
  grid-row: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
`;
