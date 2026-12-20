import styled from "styled-components";
import { deletable, desktopPoint, holdForMenu } from "../desktopPoint";
import { draggable, dropTargetOf, isDropOver } from "../drag";
import { entries } from "../fileSystem";
import Icon from "../Icon";
import PhonePhoto from "../PhonePhoto";
import { useOsStore, visibleEntries } from "../osStore";
import { Well, palette, pixelFont } from "../retro";

const Grid = styled.ul`
  background: ${palette.folder};
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-content: start;
  gap: 12px;
  height: 100%;
  margin: 0;
  padding: 14px;
  overflow: auto;
  list-style: none;
`;

const Thumb = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 4px;
  border: none;
  background: ${({ $selected }) => ($selected ? palette.select : "none")};
  color: ${({ $selected }) => ($selected ? palette.selectText : palette.ink)};
  font: 400 17px ${pixelFont};
  cursor: pointer;
  touch-action: none;
  /* Held on a phone it opens its own menu, not the system's. */
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
  /* Lifted while dragged; hidden files show faded, as in file managers. */
  opacity: ${({ $lifted, $hidden }) => ($lifted ? 0.4 : $hidden ? 0.55 : 1)};

  /* A picture is no bigger than a file's icon: a glimpse, opened to see. */
  canvas {
    width: 48px;
    height: 48px;
  }
`;

const Empty = styled.p`
  grid-column: 1 / -1;
  margin: 0;
  font: 400 18px ${pixelFont};
  color: ${palette.shadow};
`;

// A folder window: thumbnails select on click and open on double click, and
// can be deleted like the desktop's icons. The trash is one too, showing what
// was deleted.
const Folder = ({ entry }) => {
  const selectedId = useOsStore((s) => s.selectedId);
  const select = useOsStore((s) => s.select);
  const open = useOsStore((s) => s.open);
  const trash = useOsStore((s) => s.trash);
  const openMenu = useOsStore((s) => s.openMenu);
  const trashed = useOsStore((s) => s.trashed);
  const showHidden = useOsStore((s) => s.showHidden);
  const dragging = useOsStore((s) => s.dragging);
  const isTrash = entry.id === "trash";
  useOsStore((s) => s.locations);
  const childrenOf = useOsStore((s) => s.childrenOf);
  const children = isTrash
    ? trashed.map((id) => entries[id])
    : visibleEntries(childrenOf(entry.id), showHidden);

  // A right click, or a held finger, in the folder's empty space offers to
  // show hidden files. Not in the trash, and a file keeps its own menu.
  const menuInside = isTrash
    ? {}
    : {
        onContextMenu: (event) => {
          event.preventDefault();
          event.stopPropagation();
          const { x, y } = desktopPoint(event);
          openMenu(entry.id, x, y, true);
        },
        onPointerDown: (event) => {
          if (event.target.closest("button")) return;
          holdForMenu(event, ({ x, y }) => openMenu(entry.id, x, y, true));
        },
      };

  return (
    <Well {...menuInside}>
      <Grid>
        {children.length === 0 && <Empty>This folder is empty.</Empty>}
        {children.map((child) => {
          const dropHere = isDropOver(dragging, dropTargetOf(child));
          return (
            <li key={child.id}>
              <Thumb
                type="button"
                data-drop-here={dropHere || undefined}
                $selected={selectedId === child.id || dropHere}
                $lifted={dragging?.entryId === child.id}
                $hidden={child.hidden}
                data-drop={dropTargetOf(child)}
                onClick={() =>
                  selectedId === child.id ? open(child.id) : select(child.id)
                }
                onDoubleClick={() => open(child.id)}
                onKeyDown={(event) => event.key === "Enter" && open(child.id)}
                {...deletable(child.id, { trash, openMenu })}
                {...draggable(child.id)}
              >
                {child.src ? (
                  <PhonePhoto src={child.src} alt="" fit="cover" />
                ) : (
                  <Icon kind={child.icon} />
                )}
                <span>{child.name}</span>
              </Thumb>
            </li>
          );
        })}
      </Grid>
    </Well>
  );
};

export default Folder;
