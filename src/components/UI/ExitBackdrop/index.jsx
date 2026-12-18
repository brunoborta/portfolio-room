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

  // At the phone on the desk (touch screens only) the taps go to the 3D
  // scene: on the phone they open its apps, beside it they go back
  // (src/components/models/Phone.jsx). Escape still goes back.
  return away && view !== "phone" ? (
    <Layer data-testid="exit-backdrop" data-zoom="out" onClick={back} />
  ) : null;
};

export default ExitBackdrop;
