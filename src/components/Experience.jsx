import { useControls } from "../utils/debugControls";
import { useHitBoxes } from "../stores/hitBoxes";

import Camera from "./Camera";
import CameraRig from "./CameraRig";
import Apartment from "./Apartment";
import { useNightMix } from "../lighting/useNightMix";
import { lazy, Suspense, useRef } from "react";
import { useTheme } from "../hooks/useTheme";
import { useIntro } from "../hooks/useIntro";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

// #debug only: downloaded when "Show Performance" is turned on.
const Perf = lazy(() =>
  import("r3f-perf").then((module) => ({ default: module.Perf }))
);

// The room waits a bit further back behind the intro overlay and glides in
// as it clears. Lives on a wrapper group: the camera belongs to the
// CameraRig, which would overwrite any tween on it.
const DOLLY_START_Z = -2.5;

export default function Experience() {
  const dollyRef = useRef();
  const { isLight } = useTheme();
  useNightMix(isLight);
  const { introCompleted } = useIntro();
  const { perfVisible } = useControls({
    perfVisible: { value: false, label: "Show Performance" },
    hitBoxes: {
      value: false,
      label: "Caixas clicáveis",
      onChange: (show) => useHitBoxes.setState({ show }),
    },
  });

  useGSAP(
    () => {
      if (!introCompleted) return;
      gsap.to(dollyRef.current.position, {
        z: 0,
        duration: 1.8,
        ease: "power3.out",
      });
    },
    { dependencies: [introCompleted] }
  );

  return (
    <>
      {perfVisible && (
        <Suspense fallback={null}>
          <Perf position="top-left" />
        </Suspense>
      )}
      <Camera />
      <CameraRig />
      <group ref={dollyRef} position-z={DOLLY_START_Z}>
        <Apartment />
      </group>
    </>
  );
}
