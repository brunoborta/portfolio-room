import styled from "styled-components";

export const Container = styled.div`
  position: relative;
  display: ${({ $isVisible }) => ($isVisible ? "flex" : "none")};
  margin-top: ${({ $marginTop }) => $marginTop};
  opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
`;

export const StyledButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 1rem 2.25rem;

  border: none;
  border-radius: 999px;
  background-color: var(--color-action);
  color: var(--color-on-action);
  box-shadow: 0 0.5rem 1.25rem -0.5rem rgba(21, 24, 51, 0.35);

  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;

  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background-color var(--time-animation-theme) ease,
    color var(--time-animation-theme) ease;

  svg {
    width: 1.4rem;
    height: 1.4rem;
    flex-shrink: 0;
  }

  .arrow {
    width: 1.15rem;
    height: 1.15rem;
    transition: transform 0.25s ease;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 0.9rem 1.75rem -0.6rem rgba(21, 24, 51, 0.4);
  }

  &:hover .arrow {
    transform: translateX(4px);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 0.35rem 0.9rem -0.4rem rgba(21, 24, 51, 0.35);
  }

  &:focus-visible {
    outline: 2px solid var(--color-action);
    outline-offset: 3px;
  }
`;
