import styled from "styled-components";
import { DESKTOP } from "./fileSystem";
import { useOsStore } from "./osStore";
import { palette, pixelFont, raised } from "./retro";

const WIDTH = 180;
const ITEM_HEIGHT = 34;

const Menu = styled.ul`
  ${raised};
  position: absolute;
  z-index: 10000;
  width: ${WIDTH}px;
  margin: 0;
  padding: 4px;
  list-style: none;
`;

const Item = styled.button`
  display: block;
  width: 100%;
  height: ${ITEM_HEIGHT}px;
  padding: 0 14px;
  border: none;
  background: none;
  text-align: left;
  font: 400 17px ${pixelFont};
  color: ${palette.ink};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: ${palette.select};
    color: ${palette.selectText};
    outline: none;
  }
`;

// The right-click menu of a file: open it, and move it to the trash or, from
// the trash, put it back. Nothing is deleted from the trash.
const ContextMenu = () => {
  const menu = useOsStore((s) => s.menu);
  const open = useOsStore((s) => s.open);
  const trash = useOsStore((s) => s.trash);
  const restore = useOsStore((s) => s.restore);
  const closeMenu = useOsStore((s) => s.closeMenu);
  const trashed = useOsStore((s) => s.trashed);
  if (!menu) return null;

  const { entryId } = menu;
  const items = [{ label: "Open", run: () => open(entryId) }];
  if (trashed.includes(entryId)) {
    items.push({ label: "Restore", run: () => restore(entryId) });
  } else if (entryId !== "trash") {
    items.push({ label: "Delete", run: () => trash(entryId) });
  }

  // Kept on the desktop, even when opened near an edge.
  const height = items.length * ITEM_HEIGHT + 8;
  const left = Math.min(menu.x, DESKTOP.width - WIDTH);
  const top = Math.min(menu.y, DESKTOP.height - height);

  return (
    <Menu
      role="menu"
      style={{ left, top }}
      onClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => event.preventDefault()}
    >
      {items.map(({ label, run }) => (
        <li key={label} role="none">
          <Item
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              run();
            }}
          >
            {label}
          </Item>
        </li>
      ))}
    </Menu>
  );
};

export default ContextMenu;
