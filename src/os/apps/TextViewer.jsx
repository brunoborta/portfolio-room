import styled from "styled-components";
import { palette, sunken } from "../retro";

const Paper = styled.pre`
  ${sunken};
  box-sizing: border-box;
  height: 100%;
  margin: 0;
  padding: 14px 16px;
  overflow: auto;
  font:
    400 17px/1.5 "JetBrains Mono",
    monospace;
  color: ${palette.ink};
  white-space: pre-wrap;
  user-select: text;
`;

const TextViewer = ({ entry }) => <Paper>{entry.content}</Paper>;

export default TextViewer;
