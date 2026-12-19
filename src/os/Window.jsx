import styled from "styled-components";
import { isDropOver, startDrag } from "./drag";
import { entries } from "./fileSystem";
import { useOsStore } from "./osStore";
import { palette, pixelFont, raised } from "./retro";

const Frame = styled.section`
  ${raised};
  position: absolute;
  display: flex;
  flex-direction: column;
  /* Past the 4px bevel, so a strip of the face shows around the content. */
  padding: 7px;
  font-family: ${pixelFont};
  color: ${palette.ink};

  /* A folder's window a dragged file would land in, lit as a selection. */
  &[data-drop-here] {
    outline: 3px solid ${palette.select};
    outline-offset: -3px;
  }
`;

const TitleBar = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 4px 0 10px;
  background: ${({ $focused }) => ($focused ? palette.title : palette.shadow)};
  color: ${palette.titleText};
  font-size: 20px;
  font-weight: 600;
  cursor: grab;
  user-select: none;
  touch-action: none;

  span {
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

const Close = styled.button`
  ${raised};
  width: 24px;
  height: 22px;
  border: none;
  padding: 0;
  font: 600 18px ${pixelFont};
  line-height: 1;
  color: ${palette.ink};
  cursor: pointer;
`;

const Body = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  margin-top: 4px;
  overflow: hidden;
`;

// A folder's window takes files dropped on it, the trash's deletes them;
// other windows just stop a drop from landing on the desktop behind them.
function windowDropTarget(entryId) {
  if (entryId === "trash") return "trash";
  if (entries[entryId]?.type === "folder") return `folder:${entryId}`;
  return "window";
}

const Window = ({ win, title, focused, desktopRef, children }) => {
  const focus = useOsStore((s) => s.focus);
  const close = useOsStore((s) => s.close);
  const moveWindow = useOsStore((s) => s.moveWindow);
  const dropTarget = windowDropTarget(win.entryId);
  const dropHere = useOsStore((s) => isDropOver(s.dragging, dropTarget));

  const onTitlePointerDown = (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    startDrag(event, {
      desktop: desktopRef.current,
      onMove: (dx, dy) => moveWindow(win.id, win.x + dx, win.y + dy),
    });
  };

  return (
    <Frame
      role="dialog"
      aria-label={title}
      data-drop={dropTarget}
      data-drop-here={dropHere || undefined}
      style={{
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        zIndex: win.z,
      }}
      onPointerDown={() => focus(win.id)}
      onClick={(event) => event.stopPropagation()}
    >
      <TitleBar $focused={focused} onPointerDown={onTitlePointerDown}>
        <span>{title}</span>
        <Close aria-label={`Close ${title}`} onClick={() => close(win.id)}>
          ×
        </Close>
      </TitleBar>
      <Body>{children}</Body>
    </Frame>
  );
};

export default Window;
