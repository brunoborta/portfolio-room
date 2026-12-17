import { useEffect } from "react";
import styled from "styled-components";
import { useCameraView } from "../../../stores/cameraView";

// Invisible layer under the monitors' <Html> and over everything else while
// the camera is at a desk place: clicking it, or pressing Escape, goes back
// one level.
const Layer = styled.div`
  position: fixed;
  inset: 0;
  z-index: 20;
  cursor: zoom-out;
`;

const ExitBackdrop = () => {
  const view = useCameraView((s) => s.view);
  const back = useCameraView((s) => s.back);
  const away = view !== "room";

  useEffect(() => {
    if (!away) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") back();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [away, back]);

  return away ? <Layer data-testid="exit-backdrop" onClick={back} /> : null;
};

export default ExitBackdrop;
