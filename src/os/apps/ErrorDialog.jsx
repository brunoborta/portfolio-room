import styled from "styled-components";
import Icon from "../Icon";
import { useOsStore } from "../osStore";
import { PushButton, palette, pixelFont } from "../retro";

const Box = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  height: 100%;
  padding: 18px 20px 14px;
  background: ${palette.face};
`;

const Body = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const Message = styled.p`
  margin: 4px 0 0;
  font: 400 19px/1.35 ${pixelFont};
  color: ${palette.ink};
  white-space: pre-line;
`;

const Ok = styled(PushButton)`
  align-self: center;
  min-width: 96px;
`;

// A program that only fails: its message, and OK to close it.
const ErrorDialog = ({ entry }) => {
  const close = useOsStore((s) => s.close);
  const win = useOsStore((s) => s.windows.find((w) => w.entryId === entry.id));
  return (
    <Box>
      <Body role="alert">
        <Icon kind="error" size={40} />
        <Message>{entry.message}</Message>
      </Body>
      <Ok type="button" onClick={() => win && close(win.id)}>
        OK
      </Ok>
    </Box>
  );
};

export default ErrorDialog;
