import styled from "styled-components";

export const Container = styled.div`
  display: grid;
  grid-template-columns: 10rem 1fr;
  position: fixed;
  top: -16dvh;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--color-card);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  max-height: 15dvh;
  width: 40dvw;
  /* Above the exit backdrop (20) and the monitors' screens (30-40). */
  z-index: 50;

  box-shadow: 0 1rem 1.5rem rgba(21, 24, 51, 0.12);
  border-radius: 10px;

  // Ensure the image doesn't overflow the container
  overflow: hidden;
`;

export const ImageContainer = styled.div`
  width: 100%;
`;

export const Gramophone = styled.img`
  object-fit: cover;
  max-width: 100%;
  max-height: 100%;
`;

export const Content = styled.div`
  width: 100%;
  padding: 15px;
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
`;
