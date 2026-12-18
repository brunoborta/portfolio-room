// A phone's screen, in CSS pixels, for apps made only for phones: they run
// at this size and are scaled down whole into a phone-shaped window.
export const PHONE = { width: 360, height: 740 };

// What a window adds around its content (src/os/Window.jsx): 7px padding on
// each side, plus the 30px title bar and the 4px gap under it.
const CHROME = { w: 14, h: 48 };

// A window `height` tall whose content is exactly the phone's screen,
// scaled by `scale`.
export function phoneWindow(height) {
  const scale = (height - CHROME.h) / PHONE.height;
  return {
    size: { w: Math.round(PHONE.width * scale) + CHROME.w, h: height },
    scale,
  };
}
