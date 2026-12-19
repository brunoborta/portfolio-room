import styled from "styled-components";
import { useOsStore } from "../osStore";
import { Well, palette } from "../retro";

const Paper = styled.textarea`
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 10px 14px 12px 12px;
  border: none;
  background: ${palette.paper};
  resize: none;
  overflow: auto;
  font:
    400 17px/1.5 "JetBrains Mono",
    monospace;
  color: ${palette.ink};
  white-space: pre-wrap;
  user-select: text;

  &:focus {
    outline: none;
  }
`;

// A .txt file, open for writing. What the visitor writes stays for the
// visit, also after the window is closed.
const TextEditor = ({ entry }) => {
  const text = useOsStore((s) => s.texts[entry.id] ?? entry.content ?? "");
  const write = useOsStore((s) => s.write);
  return (
    <Well>
      <Paper
        aria-label={entry.name}
        spellCheck={false}
        value={text}
        onChange={(event) => write(entry.id, event.target.value)}
      />
    </Well>
  );
};

export default TextEditor;
