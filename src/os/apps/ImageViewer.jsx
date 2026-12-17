import styled from "styled-components";
import { palette } from "../retro";

const Frame = styled.div`
  display: grid;
  place-items: center;
  height: 100%;
  background: ${palette.dark};

  img {
    max-width: 100%;
    max-height: 100%;
  }
`;

const ImageViewer = ({ entry }) => (
  <Frame>
    <img src={entry.src} alt={entry.name} draggable={false} />
  </Frame>
);

export default ImageViewer;
