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
// colors, then blown up without smoothing. `fit` is the CSS object-fit.
export default function PhonePhoto({ src, alt, fit = "contain", className }) {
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
      const { w, h } = photoSize(image.naturalWidth, image.naturalHeight);
      canvas.width = w;
      canvas.height = h;
      context.drawImage(image, 0, 0, w, h);
      const pixels = context.getImageData(0, 0, w, h);
      crush(pixels.data);
      context.putImageData(pixels, 0, 0);
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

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
