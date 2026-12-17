import styled from "styled-components";

export const Container = styled.nav`
  position: fixed;
  top: 2rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.5rem;
  /* Above the exit backdrop (20) and the monitors' screens (30-40). */
  z-index: 50;
  background: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  padding: 1rem 2rem;
  border-radius: 50px;
  border: 1px solid var(--color-border);
  box-shadow: 0 8px 32px rgba(21, 24, 51, 0.12);
  transition:
    background-color var(--time-animation-theme) ease,
    border-color var(--time-animation-theme) ease;

  @media (max-width: 768px) {
    top: 1.5rem;
    padding: 0.8rem 1.5rem;
    gap: 1.2rem;
  }

  @media (max-width: 480px) {
    top: 1rem;
    padding: 0.6rem 1rem;
    gap: 1rem;
  }
`;

export const NavigationDot = styled.button`
  width: 10px;
  height: 10px;
  border: 2px solid
    ${({ $isActive }) =>
      $isActive ? "var(--color-text)" : "var(--color-text-muted)"};
  background-color: ${({ $isActive }) =>
    $isActive ? "var(--color-text)" : "transparent"};
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  outline: none;

  &:hover {
    transform: scale(1.3);
    border-color: var(--color-text);
    background-color: var(--color-text);
  }

  @media (max-width: 768px) {
    width: 8px;
    height: 8px;
    border-width: 1.5px;
  }

  @media (max-width: 480px) {
    width: 6px;
    height: 6px;
    border-width: 1px;
  }
`;
