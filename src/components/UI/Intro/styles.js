import styled from "styled-components";

// Overlay over the already-rendered room. Blur and wash live in custom
// properties so the reveal can tween them down to zero.
export const Container = styled.div`
  --intro-blur: 14px;
  --intro-wash: 45%;

  position: absolute;
  top: 0;
  left: 0;
  width: 100dvw;
  height: 100dvh;
  z-index: 100;
  overflow: hidden;

  background-color: color-mix(
    in srgb,
    var(--color-background) var(--intro-wash),
    transparent
  );
  -webkit-backdrop-filter: blur(var(--intro-blur));
  backdrop-filter: blur(var(--intro-blur));
`;

// Both lines start hidden a little low; the entrance raises them in turn.
const Line = styled.p`
  position: absolute;
  margin: 0;
  color: var(--color-text);
  font-weight: 700;
  line-height: 1;
  opacity: 0;
  transform: translateY(24px);
`;

export const Name = styled(Line).attrs({ as: "h1" })`
  top: 18dvh;
  right: 4rem;
  margin-left: 2rem;
  font-size: clamp(3.5rem, 9vw, 8rem);
  text-align: right;

  /* On a phone the name shrinks to stay on one line. */
  @media (width <= 480px) {
    top: 30dvh;
    right: 2rem;
    font-size: 14vw;
    white-space: nowrap;
  }
`;

// The small line above the name.
export const Lead = styled.span`
  display: block;
  margin-bottom: 0.5rem;
  font-size: clamp(1.25rem, 2.5vw, 2.25rem);
  font-weight: 500;
`;

export const Welcome = styled(Line).attrs({ as: "div" })`
  top: 36dvh;
  left: 4rem;
  margin-right: 2rem;

  h2 {
    margin: 0;
    font-size: clamp(2.25rem, 5vw, 4.5rem);
  }

  /* On a phone both lines gather around the middle of the tall screen. */
  @media (width <= 480px) {
    top: 44dvh;
    left: 2rem;

    h2 {
      font-size: 1.9rem;
    }
  }
`;

// The smaller line under the welcome.
export const Note = styled.p`
  margin: 1rem 0 0;
  font-size: clamp(1.1rem, 1.8vw, 1.6rem);
  font-weight: 500;
  color: var(--color-text-muted);
`;
