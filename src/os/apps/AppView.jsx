import styled from "styled-components";
import { palette } from "../retro";
import ContactMe from "./ContactMe";
import DragonCraft from "./DragonCraft";
import ImageViewer from "./ImageViewer";
import Photos from "./Photos";
import Snake from "./Snake";
import TextViewer from "./TextViewer";

const Placeholder = styled.div`
  display: grid;
  place-items: center;
  height: 100%;
  background: ${palette.paper};
  font-size: 18px;
`;

const APPS = {
  text: TextViewer,
  photos: Photos,
  image: ImageViewer,
  snake: Snake,
  dragoncraft: DragonCraft,
  contact: ContactMe,
};

// Picks what a window shows for its entry.
const AppView = ({ entry, focused }) => {
  const App = APPS[entry.app];
  if (!App) return <Placeholder>{entry.name} is loading…</Placeholder>;
  return <App entry={entry} focused={focused} />;
};

export default AppView;
