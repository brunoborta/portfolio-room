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

export const Toggle = styled.div`
  position: relative;
  height: 2rem;
  width: 4rem;
  border-radius: 2rem;
  background-color: var(--color-surface);
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 0 0.5rem;
  border: 1px solid var(--color-border);
`;

export const ToggleBall = styled.div`
  position: absolute;
  left: 30%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  background-color: var(--color-text);
  transition: all 0.3s ease;
  &:hover {
    width: 1.2rem;
    height: 1.2rem;
  }
`;

export const Icon = styled.svg`
  fill: var(--color-text-muted);
  width: 1.5rem;
  height: 1.5rem;
  transition: all 0.3s ease;
`;
