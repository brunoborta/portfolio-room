import { useEffect, useRef } from "react";
import { nightMix, nightTimeline } from "./lightmaps";

// Follows the theme with the baked lighting: the page opens straight into
// its theme, and a switch afterwards crossfades (with the lamps flickering
// on at night).
export function useNightMix(isLight) {
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      nightMix.value = isLight ? 0 : 1;
      return;
    }
    nightTimeline(!isLight);
  }, [isLight]);
}
