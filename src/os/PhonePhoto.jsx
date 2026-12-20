import { useEffect, useRef } from "react";
import styled from "styled-components";
import { crush, photoSize } from "./lowRes";

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: ${({ $fit }) => $fit};
  image-rendering: pixelated;
`;

// A picture as BortaOS shows it, pixel art like its icons: drawn tiny with few
// colors, then blown up without smoothing. `fit` is the CSS object-fit;
// `pixels` ({ side, shades }) overrides how small and how few.
export default function PhonePhoto({
  src,
  alt,
  fit = "contain",
  pixels,
  className,
}) {
  const side = pixels?.side;
  const shades = pixels?.shades;
  const ref = useRef(null);

  useEffect(() => {
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      const canvas = ref.current;
      if (cancelled || !canvas) return;
      // No 2D canvas (jsdom, some locked-down browsers): stay blank.
      const context = canvas.getContext("2d");
      if (!context) return;
      const { w, h } = photoSize(image.naturalWidth, image.naturalHeight, side);
      canvas.width = w;
      canvas.height = h;
      context.drawImage(image, 0, 0, w, h);
      const data = context.getImageData(0, 0, w, h);
      crush(data.data, shades);
      context.putImageData(data, 0, 0);
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, side, shades]);

  return (
    <Canvas
      ref={ref}
      role="img"
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      $fit={fit}
      className={className}
    />
  );
}
