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
  },
};

export const fonts = {
  display: '"Space Grotesk", sans-serif',
  body: '"Inter", sans-serif',
  mono: '"JetBrains Mono", monospace',
};
