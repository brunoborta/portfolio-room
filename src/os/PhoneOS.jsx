import { useState } from "react";
import styled, { keyframes } from "styled-components";
import EggCounter from "../eggs/EggCounter";
import AppView from "./apps/AppView";
import ContextMenu from "./ContextMenu";
import { deletable } from "./desktopPoint";
import { entries } from "./fileSystem";
import Icon from "./Icon";
import { useOsStore, visibleEntries } from "./osStore";
import { palette, pixelFont, raised } from "./retro";
import { parentOf, useCameraView } from "../stores/cameraView";
import PixelCheck from "./PixelCheck";
import { usesMouse } from "../utils/pointer";

// On touch screens BortaOS runs full screen, like an app, instead of on the
// monitor in the 3D room: there it is too small to use with a finger. Same
// files, same store: the topmost open window is the app on screen, and
// going back closes it. The camera flies to the phone on the desk first,
// and the app opens out of its screen when it gets there.
export default function PhoneOS() {
  const [touch] = useState(() => !usesMouse());
  const onPhone = useCameraView((s) => s.view === "phoneOs");
  if (!touch || !onPhone) return null;
  return <Phone />;
}

// BortaOS's home screen as the 3D phone on the desk shows it: the same
// screen, still, for the eye only (src/components/models/Phone.jsx).
export function PhoneHomePreview() {
  return <Phone preview />;
}

function Phone({ preview = false }) {
  const windows = useOsStore((s) => s.windows);
  const open = useOsStore((s) => s.open);
  const close = useOsStore((s) => s.close);
  const trash = useOsStore((s) => s.trash);
  const openMenu = useOsStore((s) => s.openMenu);
  const closeMenu = useOsStore((s) => s.closeMenu);
  const trashed = useOsStore((s) => s.trashed);
  const showHidden = useOsStore((s) => s.showHidden);
  const setShowHidden = useOsStore((s) => s.setShowHidden);
  // Read for their changes; childrenOf uses them.
  useOsStore((s) => s.locations);
  const childrenOf = useOsStore((s) => s.childrenOf);
  const [menuOpen, setMenuOpen] = useState(false);

  const top = preview
    ? null
    : windows.reduce((a, b) => (b.z > (a?.z ?? -1) ? b : a), null);
  const entry = top ? entries[top.entryId] : null;
  const isFolder = entry?.type === "folder" && entry.id !== "trash";
  const iconOf = (item) =>
    item.id === "trash" && trashed.length ? "trashFull" : item.icon;
  const leave = () => useCameraView.getState().setView(parentOf("phoneOs"));

  return (
    <Screen
      aria-label={preview ? undefined : "BortaOS"}
      aria-hidden={preview || undefined}
      inert={preview || undefined}
      data-desktop={preview ? undefined : true}
      $preview={preview}
      // A file's menu (held finger) closes at a touch anywhere else.
      onPointerDownCapture={(event) => {
        if (!event.target.closest("[role=menu]")) closeMenu();
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <Header>
        {entry ? (
          <HeaderButton
            type="button"
            aria-label="Back"
            onClick={() => {
              setMenuOpen(false);
              close(top.id);
            }}
          >
            ‹
          </HeaderButton>
        ) : null}
        <Title>{entry ? entry.name : "BortaOS 3.11"}</Title>
        {isFolder && (
          <HeaderButton
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ⋮
          </HeaderButton>
        )}
        {!entry && (
          <HeaderButton
            type="button"
            aria-label="Close BortaOS"
            onClick={leave}
          >
            ×
          </HeaderButton>
        )}
      </Header>

      {menuOpen && isFolder && (
        <Menu role="menu">
          <MenuItem
            type="button"
            role="menuitemcheckbox"
            aria-checked={showHidden}
            onClick={() => {
              setShowHidden(!showHidden);
              setMenuOpen(false);
            }}
          >
            <PixelCheck checked={showHidden} />
            Show hidden files
          </MenuItem>
        </Menu>
      )}

      <Body>
        {entry ? (
          <>
            <h2 className="sr-only">{entry.name}</h2>
            <AppView key={top.id} entry={entry} focused />
          </>
        ) : (
          <Grid>
            {visibleEntries(childrenOf("desktop"), showHidden).map((item) => (
              <li key={item.id}>
                <Tile
                  type="button"
                  onClick={() => open(item.id)}
                  {...(preview ? {} : deletable(item.id, { trash, openMenu }))}
                >
                  <Icon kind={iconOf(item)} size={56} />
                  <span>{item.name}</span>
                </Tile>
              </li>
            ))}
          </Grid>
        )}
      </Body>

      {!preview && (
        <ContextMenu
          bounds={{ width: window.innerWidth, height: window.innerHeight }}
        />
      )}
      {!preview && <EggCounter place="phone" />}
    </Screen>
  );
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Screen = styled.section`
  position: fixed;
  inset: 0;
  /* Above the theme switch and the chapter bar: it is the whole screen. */
  z-index: 55;
  display: flex;
  flex-direction: column;
  background: ${palette.desktop};
  font-family: ${pixelFont};
  color: ${palette.ink};
  /* Waits for the camera to fly into the phone's screen (1.2s), which shows
     this same screen by then: the apps take over from it. */
  animation: ${fadeIn} 0.3s ease-out 1.15s both;

  /* On the 3D phone: the size of its screen, still. */
  ${({ $preview }) =>
    $preview &&
    `
    position: absolute;
    z-index: auto;
    animation: none;
  `}

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const Header = styled.header`
  ${raised};
  display: flex;
  align-items: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top)) 10px 8px;
  background: ${palette.title};
  box-shadow: none;
  color: ${palette.titleText};
`;

const Title = styled.span`
  flex: 1;
  overflow: hidden;
  font-size: 22px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const HeaderButton = styled.button`
  ${raised};
  width: 40px;
  height: 36px;
  border: none;
  padding: 0;
  font: 600 24px ${pixelFont};
  line-height: 1;
  color: ${palette.ink};
`;

const Menu = styled.div`
  ${raised};
  position: absolute;
  top: calc(56px + env(safe-area-inset-top));
  right: 10px;
  z-index: 1;
  padding: 4px;
`;

const MenuItem = styled.button`
  display: block;
  padding: 10px 14px;
  border: none;
  background: none;
  font: 400 20px ${pixelFont};
  color: ${palette.ink};
`;

const Body = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding-bottom: env(safe-area-inset-bottom);

  /* An app fills the screen. DragonCraft, a phone game, plays at the
     phone's own size here, not scaled down into a phone-shaped window. */
  > *:not(h2):not(ul) {
    height: 100%;
  }
  iframe {
    width: 100%;
    height: 100%;
    transform: none;
  }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 24px 8px;
  margin: 0;
  padding: 24px 12px;
  list-style: none;
`;

const Tile = styled.button`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: none;
  background: none;
  font: 400 17px ${pixelFont};
  color: ${palette.label};
  text-shadow: 1px 1px 0 ${palette.labelShadow};
  overflow-wrap: anywhere;
  /* Held, it opens its own menu, not the system's. */
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
`;
