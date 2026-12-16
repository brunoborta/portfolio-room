import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;

export const Container = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: var(--color-background);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: ${fadeIn} 0.3s ease-in;
`;

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  max-width: 400px;
  width: 90%;
`;

export const Logo = styled.div`
  font-size: 4rem;
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: 0.2em;
  animation: ${pulse} 2s ease-in-out infinite;

  @media (max-width: 768px) {
    font-size: 3rem;
  }
`;

export const LoadingText = styled.p`
  font-size: 1.2rem;
  color: var(--color-text-muted);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 300;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

export const ProgressBar = styled.div`
  width: 100%;
  height: 4px;
  background-color: var(--color-border);
  border-radius: 2px;
  overflow: hidden;
  position: relative;
`;

export const ProgressFill = styled.div`
  height: 100%;
  width: 0%;
  background-color: var(--color-text);
  border-radius: 2px;
  transition: background-color 0.3s ease;
`;

export const ProgressText = styled.span`
  font-size: 0.9rem;
  color: var(--color-text-muted);
  font-weight: 300;
  letter-spacing: 0.05em;

  &::after {
    content: "%";
  }
`;
