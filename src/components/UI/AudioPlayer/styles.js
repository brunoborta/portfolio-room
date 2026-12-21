import styled from "styled-components";

// A laptop's short screen (1280x631, a MacBook Air's 1440x790): the card's
// full-size text, button and waveform would make it too tall for it. Only
// with a mouse: a tablet lying down is as short, and takes the touch width.
const SHORT =
  "@media (min-width: 769px) and (max-height: 800px) and (hover: hover) and (pointer: fine)";
// A touch screen, a tablet's included, whatever its width.
const TOUCH = "@media not ((hover: hover) and (pointer: fine))";

export const Container = styled.div`
  display: grid;
  grid-template-columns: 10rem 1fr;
  position: fixed;
  /* Hidden above the screen; useShowBadge slides it to and from here. The
     card is as tall as its content, so this clears it at any viewport. */
  top: -15rem;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  width: 40dvw;
  /* Above the exit backdrop (20) and the monitors' screens (30-40). */
  z-index: 50;

  box-shadow: 0 1rem 1.5rem rgba(21, 24, 51, 0.12);
  border-radius: 10px;

  // Ensure the image doesn't overflow the container
  overflow: hidden;

  /* 40dvw of a phone is narrower than the picture's 10rem column alone,
     which pushed the title, button and waveform out of the box. */
  @media (max-width: 768px) {
    width: 92dvw;
    grid-template-columns: 6rem 1fr;
  }

  /* A tablet wider than 768px would fall back to 40dvw and get a smaller
     card than a smaller tablet: touch screens keep the phone's width, up to
     the card's full size. */
  ${TOUCH} {
    width: min(92dvw, 44rem);
  }

  /* As wide as on any desktop: only its height is kept down. */
  ${SHORT} {
    grid-template-columns: 7rem 1fr;
  }
`;

// The picture fills its column without setting the card's height.
export const ImageContainer = styled.div`
  position: relative;
  width: 100%;
`;

export const Gramophone = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const Content = styled.div`
  width: 100%;
  padding: 15px;

  @media (max-width: 768px) {
    padding: 10px;
  }

  ${SHORT} {
    padding: 10px;
  }
`;

export const TopWrapper = styled.div`
  display: flex;

  justify-content: space-between;
`;

export const DescriptionWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

export const Title = styled.h3`
  font-size: 1.5rem;
  font-weight: 500;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }

  ${SHORT} {
    font-size: 1.1rem;
  }
`;

export const SongTime = styled.p`
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--color-text-muted);
  margin-top: 2px;
`;

export const Button = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;

  padding: 1rem;
  font-size: 1.5rem;
  border: none;
  background: var(--color-border);
  color: var(--color-text);
  border-radius: 50%;
  cursor: pointer;

  @media (max-width: 768px) {
    padding: 0.6rem;
    font-size: 1.1rem;
  }

  ${SHORT} {
    padding: 0.6rem;
    font-size: 1.1rem;
  }
`;

// WaveSurfer draws at this box's height ("auto"), so it shrinks with it.
export const Waveform = styled.div`
  height: 60px;

  ${SHORT} {
    height: 40px;
  }
`;
