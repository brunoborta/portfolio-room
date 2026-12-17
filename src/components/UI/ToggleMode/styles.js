import { styled } from "styled-components";

export const Container = styled.div`
  position: fixed;
  top: 1rem;
  right: 1rem;
  /* Above the exit backdrop (20) and the monitors' screens (30-40). */
  z-index: 50;
  cursor: pointer;
  border-radius: 50%;
  padding: 0.5rem;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

export const Toggle = styled.button`
  position: relative;
  height: 2rem;
  width: 4rem;
  padding: 0;
  border-radius: 2rem;
  background-color: var(--color-surface);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid var(--color-border);

  &:focus-visible {
    outline: 2px solid var(--color-text);
    outline-offset: 2px;
  }
`;

export const ToggleBall = styled.span`
  position: absolute;
  z-index: 1;
  top: 50%;
  left: ${({ $right }) => ($right ? "calc(100% - 1.65rem)" : "0.25rem")};
  transform: translateY(-50%);
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  background-color: var(--color-text);
  transition:
    left 0.3s ease,
    transform 0.3s ease;

  ${Toggle}:hover & {
    transform: translateY(-50%) scale(0.86);
  }
`;

export const Icon = styled.svg`
  position: absolute;
  top: 50%;
  ${({ $side }) => $side}: 0.4rem;
  transform: translateY(-50%);
  width: 1rem;
  height: 1rem;
  fill: var(--color-text-muted);
  pointer-events: none;
`;
