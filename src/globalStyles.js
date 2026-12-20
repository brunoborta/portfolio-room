import { createGlobalStyle } from "styled-components";
import { fonts } from "./themes";

const GlobalStyle = createGlobalStyle`
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  --color-background: ${({ theme }) => theme.colors.background};
  --color-surface: ${({ theme }) => theme.colors.surface};
  --color-card: ${({ theme }) => theme.colors.card};
  --color-border: ${({ theme }) => theme.colors.border};
  --color-text: ${({ theme }) => theme.colors.text};
  --color-text-muted: ${({ theme }) => theme.colors.textMuted};
  --color-accent: ${({ theme }) => theme.colors.accent};
  --color-action: ${({ theme }) => theme.colors.action};
  --color-on-action: ${({ theme }) => theme.colors.onAction};
  --color-screen: ${({ theme }) => theme.colors.screen};
  --color-screen-pattern: ${({ theme }) => theme.colors.screenPattern};
  --color-screen-text: ${({ theme }) => theme.colors.screenText};
  --color-screen-text-shadow: ${({ theme }) => theme.colors.screenTextShadow};
  --color-screen-paper: ${({ theme }) => theme.colors.screenPaper};
  --color-screen-ink: ${({ theme }) => theme.colors.screenInk};
  --color-screen-heading: ${({ theme }) => theme.colors.screenHeading};

  --font-display: ${fonts.display};
  --font-body: ${fonts.body};
  --font-mono: ${fonts.mono};

  --time-animation-theme: 0.3s;

  scroll-behavior: smooth;
}

/* The custom cursor (src/cursor) replaces the arrow everywhere but on the
   monitors' screens in use. */
body.ball-cursor,
body.ball-cursor *:not([data-native-cursor], [data-native-cursor] *) {
  cursor: none !important;
}

body {
  background-color: var(--color-background);
  color: var(--color-text);
  transition: background-color var(--time-animation-theme) ease,
    color var(--time-animation-theme) ease;
}

body, input, textarea, button {
  font-family: var(--font-body);
}

/* On a touch screen a held finger selects text and opens the phone's menu,
   over a site that is mostly something to touch. Not there: only where
   the visitor writes. A mouse still selects as usual. */
@media (hover: none) and (pointer: coarse) {
  body {
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }

  input, textarea, [contenteditable] {
    -webkit-user-select: text;
    user-select: text;
    -webkit-touch-callout: default;
  }
}

h1, h2, h3 {
  font-family: var(--font-display);
}

a {
  color: var(--color-accent);
}

#root {
  position: fixed;
  height: 100dvh;
  width: 100dvw;
  display: flex;
  justify-content: center;
  align-items: center;
}
`;

export default GlobalStyle;
