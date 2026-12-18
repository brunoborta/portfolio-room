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
  font-size: clamp(3.5rem, 9vw, 8rem);
  text-align: right;

  @media (width <= 425px) {
    right: 2rem;
  }
`;

export const Welcome = styled(Line).attrs({ as: "h2" })`
  top: 36dvh;
  left: 4rem;
  font-size: clamp(2.25rem, 5vw, 4.5rem);

  @media (width <= 425px) {
    left: 2rem;
  }
`;
