import { CanvasTexture, Color, SRGBColorSpace } from "three";

// The room has no lights: its models are lit by baked lightmaps. The duck
// isn't baked, so a matcap gives it its roundness instead: a picture of a
// lit sphere, light from the top left, that each point samples by the way
// it faces.
export function sphereShading() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const paint = canvas.getContext("2d");
  const light = paint.createRadialGradient(
    size * 0.38,
    size * 0.32,
    size * 0.04,
    size / 2,
    size / 2,
    size / 2
  );
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.55, "#d9d9d9");
  light.addColorStop(1, "#7a7a7a");
  paint.fillStyle = light;
  paint.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// At night the room's bakes are darker and bluer; the duck follows.
export const NIGHT = new Color("#5A5F8C");

// Light falling from a strip along the top: bright up there, dimmer down.
export function topGlow() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const paint = canvas.getContext("2d");
  const light = paint.createLinearGradient(0, 0, 0, 128);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.35, "#9a9a9a");
  light.addColorStop(1, "#4a4a4a");
  paint.fillStyle = light;
  paint.fillRect(0, 0, 4, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
