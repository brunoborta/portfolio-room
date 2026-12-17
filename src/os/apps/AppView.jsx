import styled from "styled-components";
import { palette } from "../retro";

const Placeholder = styled.div`
  display: grid;
  place-items: center;
  height: 100%;
  background: ${palette.paper};
  font-size: 18px;
`;

// Picks what a window shows for its entry. Each app fills its slot here.
const AppView = ({ entry }) => (
  <Placeholder>{entry.name} is loading…</Placeholder>
);

export default AppView;
