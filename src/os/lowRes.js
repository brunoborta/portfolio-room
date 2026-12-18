// Pictures in BortaOS look as if shot on a phone in the early 2000s: tiny
// (QCIF, 176x144, was a common camera size) and with few colors.
export const PHOTO_SIDE = 176;
export const SHADES = 24;

// The picture's size once shrunk to the phone's: longer side PHOTO_SIDE,
// never enlarged.
export function photoSize(width, height, side = PHOTO_SIDE) {
  const scale = Math.min(1, side / Math.max(width, height));
  return {
    w: Math.max(1, Math.round(width * scale)),
    h: Math.max(1, Math.round(height * scale)),
  };
}

// Rounds each color channel of RGBA pixel data to `shades` levels, in place.
export function crush(data, shades = SHADES) {
  const step = 255 / (shades - 1);
  for (let i = 0; i < data.length; i++) {
    if (i % 4 !== 3) data[i] = Math.round(data[i] / step) * step;
  }
  return data;
}
