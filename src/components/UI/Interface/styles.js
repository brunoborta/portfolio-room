import styled, { keyframes } from "styled-components";

const mouseScroll = keyframes`
  0% {
    top: 0.5rem;
    opacity: 1;
  }
  70% {
    top: 2rem;
  }
  100% {
    top: 2rem;
    opacity: 0;
  }
`;

export const Container = styled.div`
  position: relative;
  width: 100dvw;
  display: flex;
  flex-direction: column;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  pointer-events: ${({ $hidden }) => ($hidden ? "none" : "auto")};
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

export const Paragraph = styled.p`
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--color-text);
  transition: all var(--time-animation-theme) ease;
`;

export const Comment = styled.p`
  font-size: 0.7rem;
  color: var(--color-text-muted);
  transition: all var(--time-animation-theme) ease;
`;

export const TitleSection = styled.h3`
  font-size: 2.25rem;
  line-height: 1.15;
  margin-bottom: 0.5rem;
  color: var(--color-text);
  transition: all var(--time-animation-theme) ease;
`;

export const Mouse = styled.div`
  position: absolute;
  bottom: 5rem;
  left: 50%;
  border: 2px solid var(--color-text-muted);
  transform: translateX(-50%);
  height: 3.3rem;
  width: 2rem;
  border-radius: 2rem;

  &::after {
    content: "";
    position: absolute;
    top: 0.5rem;
    left: 50%;
    transform: translateX(-50%);
    height: 0.6rem;
    width: 0.6rem;
    background-color: var(--color-text-muted);

    border-radius: 50%;

    animation: ${mouseScroll} 2s infinite;
  }
`;

export const Section = styled.section`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  width: 100%;
  height: ${({ height }) => height || "100dvh"};
`;

export const SectionFull = styled(Section)`
  padding: 0 4rem;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
`;

export const SectionWithPadding = styled(Section)`
  padding: 0 4rem;
`;

export const SectionBlank = styled(Section)`
  grid-template-rows: 1fr;
  grid-template-columns: 1fr;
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

// A small card floating over the room: translucent so the scene stays
// visible behind it.
export const FloatingCard = styled.div`
  grid-column: ${(props) => props.$column ?? 1};
  grid-row: ${(props) => props.$row ?? 2};
  align-self: center;
  justify-self: ${(props) => (props.$right ? "end" : "start")};
  width: min(32rem, calc(100% - 8rem));
  margin: 0 4rem;
  padding: 2.5rem;

  display: flex;
  flex-direction: column;
  gap: 1rem;

  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  border-radius: 1.5rem;
  box-shadow: 0 1.5rem 3rem rgba(21, 24, 51, 0.12);
  transition: all var(--time-animation-theme) ease;
`;

export const Socials = styled.div`
  display: flex;
  align-items: center;
  margin-top: 0.5rem;
  gap: 2rem;
  svg {
    height: 2.5rem;
    width: 2.5rem;
    fill: var(--color-accent);
    transition: all var(--time-animation-theme) ease;
  }
`;
