// Whether the visitor has a mouse (or trackpad): hover and fine pointing.
// Touch screens get the chapter bar instead of the cursor's numbers. With
// no matchMedia at all (tests), assume a mouse.
export const usesMouse = () =>
  window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? true;
