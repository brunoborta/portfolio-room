import styled from "styled-components";

const GAME_URL = "https://dragoncraft.pages.dev";

const Frame = styled.iframe`
  display: block;
  width: 100%;
  height: 100%;
  border: none;
  background: #000;

  [data-dragging] & {
    pointer-events: none;
  }
`;

// Mounted only while its window is open, so the game loads on demand.
const DragonCraft = () => (
  <Frame src={GAME_URL} title="DragonCraft" allow="fullscreen" />
);

export default DragonCraft;
