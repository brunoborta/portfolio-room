import { useMemo } from "react";
import { DESKTOP } from "./fileSystem";
import { palette } from "./retro";
import { arrowField } from "./wallpaperArrows";

// Every arrow on the wallpaper begs the visitor to open contact-me.exe.
const Wallpaper = ({ center }) => {
  const arrows = useMemo(
    () =>
      arrowField(center, {
        rings: 6,
        perRing: 12,
        width: DESKTOP.width,
        height: DESKTOP.height,
      }),
    [center]
  );

  return (
    <svg
      width={DESKTOP.width}
      height={DESKTOP.height}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      {arrows.map(({ x, y, angle }) => (
        <path
          key={`${x.toFixed(1)}:${y.toFixed(1)}`}
          d="M -14 -3 H 4 V -8 L 14 0 L 4 8 V 3 H -14 Z"
          style={{ fill: palette.arrows }}
          transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}
          shapeRendering="crispEdges"
        />
      ))}
    </svg>
  );
};

export default Wallpaper;
