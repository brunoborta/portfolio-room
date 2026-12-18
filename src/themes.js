// Role-based tokens: components ask for "the card" or "the muted text",
// never for a named color, so the palette can follow the room's lighting.
export const lightTheme = {
  colors: {
    background: "#EEE8F5",
    surface: "#FBF9FD",
    card: "rgba(251, 249, 253, 0.72)",
    border: "#D3B4E6",
    text: "#2D3671",
    textMuted: "#6E6290",
    // Accent is reserved for links; buttons use the action pair.
    accent: "#B35400",
    action: "#2D3671",
    onAction: "#EEE8F5",
    // The monitors' screens: BortaOS's desktop and the right monitor's page.
    screen: "#F4EFE2",
    screenPattern: "#E2D9C4",
    screenText: "#2D3671",
    screenTextShadow: "rgba(255, 255, 255, 0.7)",
    screenPaper: "#F4EFE2",
    screenInk: "#111118",
    screenHeading: "#2D3671",
  },
};

export const darkTheme = {
  colors: {
    background: "#151833",
    surface: "#232A5C",
    card: "rgba(35, 42, 92, 0.72)",
    border: "#3A4380",
    text: "#EDE7F6",
    textMuted: "#A99CC8",
    accent: "#F2D16B",
    action: "#EDE7F6",
    onAction: "#151833",
    screen: "#1E2450",
    screenPattern: "#2B3366",
    screenText: "#EDE7F6",
    screenTextShadow: "#0D1030",
    screenPaper: "#1E2450",
    screenInk: "#EDE7F6",
    screenHeading: "#D3B4E6",
  },
};

export const fonts = {
  display: '"Space Grotesk", sans-serif',
  body: '"Inter", sans-serif',
  mono: '"JetBrains Mono", monospace',
};
