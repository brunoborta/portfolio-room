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

  background-color: color-mix(
    in srgb,
    var(--color-background) var(--intro-wash),
    transparent
  );
  -webkit-backdrop-filter: blur(var(--intro-blur));
  backdrop-filter: blur(var(--intro-blur));
`;

export const Wrapper = styled.div`
  position: relative;
  width: 100dvw;
  height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 0 4rem;

  @media (width <= 425px) {
    padding: 0 2rem;
  }
`;

export const Sentence = styled.h2`
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: 3rem;
  text-align: center;
  color: var(--color-text);

  @media (width <= 1024px) {
    font-size: 2.5rem;
  }

  @media (width <= 425px) {
    font-size: 2rem;
  }
`;

export const SentenceWrapper = styled.div`
  display: flex;
`;

export const Cursor = styled(Sentence)`
  visibility: hidden;
  color: var(--color-text-muted);
`;
export const Joke = styled(Sentence)`
  margin-left: 0.8rem;
`;
