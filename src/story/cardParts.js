import { styled } from "styled-components";

// The chapter cards' parts, shared by ChapterCard and TouchChapterCard.

// Round, never squeezed: in a card whose text scrolls, a column of flex
// items shrinks to fit, and the circle would flatten.
export const Number = styled.span`
  flex: none;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: var(--color-text);
  color: var(--color-surface);
  font-weight: 700;
`;

export const Title = styled.h3`
  font-size: 2.25rem;
  line-height: 1.15;
  color: var(--color-text);
`;

export const Paragraph = styled.p`
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--color-text);
`;

export const Close = styled.button`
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
