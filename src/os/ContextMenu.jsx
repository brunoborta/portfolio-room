import styled from "styled-components";
import { DESKTOP, entries } from "./fileSystem";
import { useOsStore } from "./osStore";
import { palette, pixelFont, raised } from "./retro";

const WIDTH = 220;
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
  font: 400 19px ${pixelFont};
  color: ${palette.ink};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: ${palette.select};
    color: ${palette.selectText};
    outline: none;
  }
`;

const Check = styled.span`
  margin-right: 8px;
`;

// The right-click menu of a file: open it, and move it to the trash or, from
// the trash, put it back. Nothing is deleted from the trash. A folder's menu
// also turns hidden files on and off, everywhere; in a folder's empty space
// that is all it offers.
// `bounds`: the screen it is kept on, the monitor's desktop or the phone's.
const ContextMenu = ({ bounds = DESKTOP }) => {
  const menu = useOsStore((s) => s.menu);
  const open = useOsStore((s) => s.open);
  const trash = useOsStore((s) => s.trash);
  const restore = useOsStore((s) => s.restore);
  const closeMenu = useOsStore((s) => s.closeMenu);
  const trashed = useOsStore((s) => s.trashed);
  const showHidden = useOsStore((s) => s.showHidden);
  const setShowHidden = useOsStore((s) => s.setShowHidden);
  if (!menu) return null;

  const { entryId, inside } = menu;
  const items = [];
  if (!inside) {
    items.push({ label: "Open", run: () => open(entryId) });
    if (trashed.includes(entryId)) {
      items.push({ label: "Restore", run: () => restore(entryId) });
    } else if (entryId !== "trash") {
      items.push({ label: "Delete", run: () => trash(entryId) });
    }
  }
  if (entries[entryId]?.type === "folder" && entryId !== "trash") {
    items.push({
      label: "Show hidden files",
      checked: showHidden,
      run: () => setShowHidden(!showHidden),
    });
  }

  // Kept on the screen, even when opened near an edge.
  const height = items.length * ITEM_HEIGHT + 8;
  const left = Math.max(0, Math.min(menu.x, bounds.width - WIDTH));
  const top = Math.max(0, Math.min(menu.y, bounds.height - height));

  return (
    <Menu
      role="menu"
      style={{ left, top }}
      onClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => event.preventDefault()}
    >
      {items.map(({ label, run, checked }) => (
        <li key={label} role="none">
          <Item
            type="button"
            role={checked === undefined ? "menuitem" : "menuitemcheckbox"}
            aria-checked={checked}
            onClick={() => {
              closeMenu();
              run();
            }}
          >
            {checked !== undefined && (
              <Check aria-hidden="true">{checked ? "☑" : "☐"}</Check>
            )}
            {label}
          </Item>
        </li>
      ))}
    </Menu>
  );
};

export default ContextMenu;
