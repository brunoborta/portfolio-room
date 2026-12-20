import { useRef } from "react";
import styled from "styled-components";
import Achievement from "../eggs/Achievement";
import EggCounter from "../eggs/EggCounter";
import AppView from "./apps/AppView";
import ContextMenu from "./ContextMenu";
import { deletable } from "./desktopPoint";
import { draggable, dropTargetOf, isDropOver } from "./drag";
import { DESKTOP, entries } from "./fileSystem";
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
  font: 400 18px ${pixelFont};
  color: ${palette.label};
  cursor: pointer;
  touch-action: none;
  /* Held on a phone it opens its own menu, not the system's. */
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
  opacity: ${({ $lifted }) => ($lifted ? 0.4 : 1)};

  span {
    padding: 0 4px;
    white-space: nowrap;
    background: ${({ $selected }) => ($selected ? palette.select : "none")};
    color: ${({ $selected }) => ($selected ? palette.selectText : "inherit")};
    outline: ${({ $selected }) =>
      $selected ? `1px dotted ${palette.selectText}` : "none"};
    text-shadow: ${({ $selected }) =>
      $selected ? "none" : `1px 1px 0 ${palette.labelShadow}`};
  }

  &:focus-visible {
    outline: 1px dotted ${palette.label};
  }
`;

// A mouse press on a button would focus it, and the browser scrolls the
// monitor's 3D-placed page to "show" what got focus, moving the screen from
// under the pointer before the click lands. Buttons take clicks without
// focus; text fields still take it, and the keyboard still moves it.
const keepFocusPut = (event) => {
  if (!event.target.closest("input, textarea, select")) event.preventDefault();
};

// The file being dragged, following the pointer above everything.
const Ghost = styled.div`
  position: absolute;
  z-index: 10001;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  opacity: 0.8;
  pointer-events: none;
  font: 400 18px ${pixelFont};
  color: ${palette.label};
  text-shadow: 1px 1px 0 ${palette.labelShadow};
  white-space: nowrap;
`;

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
  // Read for their changes; childrenOf and positionOf use them.
  useOsStore((s) => s.positions);
  useOsStore((s) => s.locations);
  const childrenOf = useOsStore((s) => s.childrenOf);
  const positionOf = useOsStore((s) => s.positionOf);
  const dragging = useOsStore((s) => s.dragging);
  const iconOf = (entry) =>
    entry.id === "trash" && trashed.length ? "trashFull" : entry.icon;

  const topZ = Math.max(0, ...windows.map((w) => w.z));

  return (
    <Surface
      ref={surfaceRef}
      data-desktop
      data-drop="desktop"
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
      {/* Part of the wallpaper: the icons and windows after it go over it. */}
      <EggCounter place="monitor" />

      {visibleEntries(childrenOf("desktop"), showHidden).map((entry) => {
        const at = positionOf(entry.id);
        const dropHere = isDropOver(dragging, dropTargetOf(entry));
        return (
          <IconButton
            key={entry.id}
            type="button"
            data-drop={dropTargetOf(entry)}
            data-drop-here={dropHere || undefined}
            $selected={selectedId === entry.id || dropHere}
            $lifted={dragging?.entryId === entry.id}
            style={{ left: at.x, top: at.y }}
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
            {...draggable(entry.id)}
          >
            <Icon kind={iconOf(entry)} />
            <span>{entry.name}</span>
          </IconButton>
        );
      })}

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
      <Achievement place="monitor" />

      {dragging && (
        <Ghost style={{ left: dragging.x, top: dragging.y }}>
          <Icon kind={iconOf(entries[dragging.entryId])} />
          <span>{entries[dragging.entryId].name}</span>
        </Ghost>
      )}
    </Surface>
  );
};

export default Desktop;
