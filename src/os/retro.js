import styled, { css } from "styled-components";

// BortaOS's own palette. The windows keep their grey retro look in either
// theme; the desktop behind them follows the site's light/dark theme, so
// the cursor reads on the screen as it does on the room.
export const palette = {
  desktop: "var(--color-screen)",
  arrows: "var(--color-screen-pattern)",
  // The desktop's icon names.
  label: "var(--color-screen-text)",
  labelShadow: "var(--color-screen-text-shadow)",
  face: "#C3C3CB",
  light: "#FFFFFF",
  shadow: "#7B7B86",
  dark: "#1A1A22",
  title: "#2D3671",
  titleText: "#FFFFFF",
  paper: "#FFFFFF",
  // A folder's inside: grey, so the white paper of a .txt icon shows.
  folder: "#E2E2E8",
  ink: "#111118",
  select: "#2D3671",
  selectText: "#FFFFFF",
};

// Pixel type with Latin, Cyrillic and Greek, so file names in any of them
// keep the look.
export const pixelFont = '"Tiny5", "JetBrains Mono", monospace';

// A raised 3D edge, the way every button and window looked back then.
export const raised = css`
  background: ${palette.face};
  box-shadow:
    inset -2px -2px 0 ${palette.dark},
    inset 2px 2px 0 ${palette.light},
    inset -4px -4px 0 ${palette.shadow};
`;

export const sunken = css`
  background: ${palette.paper};
  box-shadow:
    inset 2px 2px 0 ${palette.shadow},
    inset 4px 4px 0 ${palette.dark},
    inset -2px -2px 0 ${palette.light};
`;

// A sunken frame around something that scrolls. The edge is an inset
// shadow, so it is drawn inside the frame: the padding is as wide as that
// edge (4 px top and left, 2 px bottom and right), and the scrollbar of
// what is inside stays off it. So the frame itself never scrolls: what
// scrolls is an element inside it (overflow: auto, filling it), as in
// every app with this frame. Scrolling the frame would draw the
// scrollbar over its edge.
export const Well = styled.div`
  ${sunken};
  box-sizing: border-box;
  height: 100%;
  padding: 4px 2px 2px 4px;
  overflow: hidden;
`;

export const PushButton = styled.button`
  ${raised};
  border: none;
  padding: 8px 18px;
  font: 600 20px ${pixelFont};
  color: ${palette.ink};
  cursor: pointer;

  &:active {
    box-shadow:
      inset 2px 2px 0 ${palette.dark},
      inset -2px -2px 0 ${palette.light},
      inset 4px 4px 0 ${palette.shadow};
  }

  &:focus-visible {
    outline: 2px dotted ${palette.ink};
    outline-offset: -8px;
  }
`;
