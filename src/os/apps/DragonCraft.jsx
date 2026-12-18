import styled from "styled-components";
import { DESKTOP } from "../fileSystem";
import { PHONE, phoneWindow } from "../phone";

const GAME_URL = "https://dragoncraft.pages.dev";

// The game runs at a phone's screen size, as on a phone, scaled down whole
// to the phone-shaped window (see its size in fileSystem.js).
const { scale } = phoneWindow(DESKTOP.height);

const Frame = styled.iframe`
  display: block;
  width: ${PHONE.width}px;
  height: ${PHONE.height}px;
  border: none;
  background: #000;
  transform: scale(${scale});
  transform-origin: 0 0;

  [data-dragging] & {
    pointer-events: none;
  }
`;

// Mounted only while its window is open, so the game loads on demand. A
// game made for phones only.
const DragonCraft = () => (
  <Frame src={GAME_URL} title="DragonCraft" allow="fullscreen" />
);

export default DragonCraft;
