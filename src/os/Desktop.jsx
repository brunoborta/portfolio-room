import { useRef } from "react";
import styled from "styled-components";
import AppView from "./apps/AppView";
import ContextMenu from "./ContextMenu";
import { deletable } from "./desktopPoint";
import { DESKTOP, desktopIds, entries } from "./fileSystem";
import Icon from "./Icon";
import { useOsStore, visibleEntries } from "./osStore";
import { palette, pixelFont } from "./retro";
import Wallpaper from "./Wallpaper";
import Window from "./Window";

const Surface = styled.div`
  position: relative;
  width: ${DESKTOP.width}px;
  height: ${DESKTOP.height}px;
  overflow: hidden;
  background: ${palette.desktop};
  font-family: ${pixelFont};
  user-select: none;
`;

const IconButton = styled.button`
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 160px;
  padding: 4px;
  border: none;
  background: none;
  font: 400 16px ${pixelFont};
  color: ${palette.titleText};
  cursor: pointer;

  span {
    padding: 0 4px;
    white-space: nowrap;
    background: ${({ $selected }) => ($selected ? palette.select : "none")};
    color: ${({ $selected }) => ($selected ? palette.selectText : "inherit")};
    outline: ${({ $selected }) =>
      $selected ? `1px dotted ${palette.selectText}` : "none"};
    text-shadow: ${({ $selected }) =>
      $selected ? "none" : `1px 1px 0 ${palette.dark}`};
  }

  &:focus-visible {
    outline: 1px dotted ${palette.titleText};
  }
`;

// A mouse press on a button would focus it, and the browser scrolls the
// monitor's 3D-placed page to "show" what got focus, moving the screen from
// under the pointer before the click lands. Buttons take clicks without
// focus; text fields still take it, and the keyboard still moves it.
const keepFocusPut = (event) => {
  if (!event.target.closest("input, textarea, select")) event.preventDefault();
};

const Desktop = () => {
  const surfaceRef = useRef(null);
  const windows = useOsStore((s) => s.windows);
  const selectedId = useOsStore((s) => s.selectedId);
  const showHidden = useOsStore((s) => s.showHidden);
  const select = useOsStore((s) => s.select);
  const open = useOsStore((s) => s.open);
  const trash = useOsStore((s) => s.trash);
  const openMenu = useOsStore((s) => s.openMenu);
  const closeMenu = useOsStore((s) => s.closeMenu);
  const trashed = useOsStore((s) => s.trashed);
  const removed = new Set(trashed);

  const topZ = Math.max(0, ...windows.map((w) => w.z));

  return (
    <Surface
      ref={surfaceRef}
      data-desktop
      onMouseDownCapture={keepFocusPut}
      onPointerDownCapture={(event) => {
        if (!event.target.closest("[role=menu]")) closeMenu();
      }}
      onClick={() => select(null)}
      onContextMenu={(event) => {
        event.preventDefault();
        closeMenu();
      }}
      onKeyDown={(event) => event.key === "Escape" && closeMenu()}
    >
      <Wallpaper center={entries["contact-me"].desktop} />

      {visibleEntries(desktopIds, showHidden, entries, removed).map((entry) => (
        <IconButton
          key={entry.id}
          type="button"
          $selected={selectedId === entry.id}
          style={{ left: entry.desktop.x, top: entry.desktop.y }}
          onClick={(event) => {
            event.stopPropagation();
            // A second click on a selected icon opens it: double clicks are
            // unreliable on touch screens.
            if (selectedId === entry.id) open(entry.id);
            else select(entry.id);
          }}
          onDoubleClick={() => open(entry.id)}
          onKeyDown={(event) => event.key === "Enter" && open(entry.id)}
          {...deletable(entry.id, { trash, openMenu })}
        >
          <Icon
            kind={
              entry.id === "trash" && trashed.length ? "trashFull" : entry.icon
            }
          />
          <span>{entry.name}</span>
        </IconButton>
      ))}

      {windows.map((win) => {
        const entry = entries[win.entryId];
        return (
          <Window
            key={win.id}
            win={win}
            title={entry.name}
            focused={win.z === topZ}
            desktopRef={surfaceRef}
          >
            <AppView entry={entry} focused={win.z === topZ} />
          </Window>
        );
      })}

      <ContextMenu />
    </Surface>
  );
};

export default Desktop;
