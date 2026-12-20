import styled from "styled-components";
import { palette } from "../retro";
import PhonePhoto from "../PhonePhoto";

const Frame = styled.div`
  height: 100%;
  background: ${palette.dark};
`;

const ImageViewer = ({ entry }) => (
  <Frame>
    <PhonePhoto src={entry.src} alt={entry.name} pixels={entry.pixels} />
  </Frame>
);

export default ImageViewer;
