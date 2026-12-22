import { Sky } from "@react-three/drei";
import { folder, useControls } from "../utils/debugControls";

import Camera from "./Camera";
import CameraRig from "./CameraRig";
import Apartment from "./Apartment";
import { useNightMix } from "../lighting/useNightMix";
import { lazy, Suspense, useRef, useState } from "react";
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

const THEME_SETTINGS = {
  light: {
    inclination: 0.55,
    azimuth: 0.1,
    mieCoefficient: 0.005,
    mieDirectionalG: 0.8,
    rayleigh: 0.5,
    turbidity: 100,
  },
  dark: {
    inclination: 0.2,
    azimuth: 0.75,
    mieCoefficient: 0.1,
    mieDirectionalG: 0.6,
    rayleigh: 0.7,
    turbidity: 50,
  },
};

export default function Experience() {
  const skyRef = useRef();
  const dollyRef = useRef();
  const { isLight } = useTheme();
  useNightMix(isLight);
  const { introCompleted } = useIntro();
  const [skySettings, setSkySettings] = useState(THEME_SETTINGS.light);

  const { perfVisible } = useControls({
    perfVisible: { value: false, label: "Show Performance" },
    Sky: folder(
      {
        azimuth: { value: 0.1, min: 0, max: 1, step: 0.01 },
        distance: { value: 1000, min: 0, max: 1000, step: 0.1 },
        mieCoefficient: { value: 0.005, min: 0, max: 1, step: 0.01 },
        mieDirectionalG: { value: 0.8, min: 0, max: 1, step: 0.01 },
        rayleigh: { value: 0.5, min: 0, max: 1, step: 0.01 },
        turbidity: { value: 100, min: 0, max: 100, step: 0.1 },
      },
      { collapsed: true }
    ),
  });

  useGSAP(() => {
    const targetSettings = isLight ? THEME_SETTINGS.light : THEME_SETTINGS.dark;

    gsap.to(skySettings, {
      duration: 1,
      ease: "power2.inOut",
      inclination: targetSettings.inclination,
      azimuth: targetSettings.azimuth,
      mieCoefficient: targetSettings.mieCoefficient,
      mieDirectionalG: targetSettings.mieDirectionalG,
      rayleigh: targetSettings.rayleigh,
      turbidity: targetSettings.turbidity,
      onUpdate: () => setSkySettings({ ...skySettings }),
    });
  }, [isLight]);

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
      <Sky ref={skyRef} {...skySettings} distance={1000} />
      <group ref={dollyRef} position-z={DOLLY_START_Z}>
        <Apartment />
      </group>
    </>
  );
}
