import styled from "styled-components";
import { useOsStore } from "./osStore";
import { palette, pixelFont, raised } from "./retro";

const DRAG_THRESHOLD = 3;

const Frame = styled.section`
  ${raised};
  position: absolute;
  display: flex;
  flex-direction: column;
  /* Past the 4px bevel, so a strip of the face shows around the content. */
  padding: 7px;
  font-family: ${pixelFont};
  color: ${palette.ink};
`;

const TitleBar = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 4px 0 10px;
  background: ${({ $focused }) => ($focused ? palette.title : palette.shadow)};
  color: ${palette.titleText};
  font-size: 18px;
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
  font: 600 16px ${pixelFont};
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

// Pointer deltas arrive in screen pixels, but the desktop is drawn through
// a 3D transform: divide by its on-screen scale, measured when the drag
// starts, so the window keeps up with the cursor.
function startDrag(event, { desktop, win, moveWindow }) {
  const rect = desktop.getBoundingClientRect();
  const scale = rect.width / desktop.offsetWidth || 1;
  const start = { x: event.clientX, y: event.clientY };
  let dragging = false;

  const onMove = (move) => {
    const dx = (move.clientX - start.x) / scale;
    const dy = (move.clientY - start.y) / scale;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    // Iframes would swallow the pointer while it passes over them.
    desktop.dataset.dragging = "true";
    dragging = true;
    moveWindow(win.id, win.x + dx, win.y + dy);
  };

  const swallowClick = (click) => {
    click.stopPropagation();
    click.preventDefault();
  };

  const onUp = () => {
    window.removeEventListener("pointermove", onMove, true);
    window.removeEventListener("pointerup", onUp, true);
    window.removeEventListener("pointercancel", onUp, true);
    delete desktop.dataset.dragging;
    if (!dragging) return;
    // The click that follows a drag is not a click on whatever is under
    // the cursor. If no click follows, stop waiting for it.
    window.addEventListener("click", swallowClick, {
      capture: true,
      once: true,
    });
    setTimeout(
      () =>
        window.removeEventListener("click", swallowClick, { capture: true }),
      0
    );
  };

  // Capture phase: the screen stops pointer events from bubbling out of it,
  // and a drag must end even when the button is released elsewhere.
  window.addEventListener("pointermove", onMove, true);
  window.addEventListener("pointerup", onUp, true);
  window.addEventListener("pointercancel", onUp, true);
}

const Window = ({ win, title, focused, desktopRef, children }) => {
  const focus = useOsStore((s) => s.focus);
  const close = useOsStore((s) => s.close);
  const moveWindow = useOsStore((s) => s.moveWindow);

  const onTitlePointerDown = (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    startDrag(event, { desktop: desktopRef.current, win, moveWindow });
  };

  return (
    <Frame
      role="dialog"
      aria-label={title}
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
