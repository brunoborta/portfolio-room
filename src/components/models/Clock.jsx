import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGLTF } from "@react-three/drei";
import { MeshBasicMaterial } from "three";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { shadeByNight } from "../../lighting/lightmaps";
import { materialColor } from "../../lighting/roomMaterials";
import { asset } from "../../utils/asset";
import { hoverRing } from "../../cursor/cursorTarget";
import { findEgg } from "../../eggs/eggStore";
import { clockHands } from "./clockHands";

// A click winds the hands round twelve hours, fast, as if the knob at the
// back were spun: the minute hand goes round once for each hour the hour
// hand moves on, and both stop back at the time.
const SPIN = { hours: 12, duration: 3.5 };

export function Clock(props) {
  const [time, setTime] = useState(() => clockHands(new Date()));
  const minuteRef = useRef();
  const hourRef = useRef();
  const spinning = useRef(false);

  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Clock.gltf")
  );
  const materials = useLightmappedMaterials("Clock", gltfMaterials);
  // The hands follow the visitor's time, so their light can't be baked (the
  // bake leaves them out). At night the sconce above lights the clock, so
  // they only dim a little.
  const handMaterial = useMemo(
    () =>
      shadeByNight(
        new MeshBasicMaterial({ color: materialColor("Clock Hand", true) }),
        0.6
      ),
    []
  );
  useEffect(() => {
    const interval = setInterval(() => setTime(clockHands(new Date())), 60000);

    return () => clearInterval(interval);
  }, []);

  const turn = ({ minuteRotation, hourRotation }) => {
    minuteRef.current.rotation.z = minuteRotation;
    hourRef.current.rotation.z = hourRotation;
  };

  const spin = (event) => {
    event.stopPropagation();
    if (spinning.current) return;
    spinning.current = true;
    const from = new Date();
    const wound = { hours: 0 };
    gsap.to(wound, {
      hours: SPIN.hours,
      duration: SPIN.duration,
      ease: "power2.inOut",
      onUpdate: () => turn(clockHands(from, wound.hours)),
      onComplete: () => {
        const now = clockHands(new Date());
        turn(now);
        setTime(now);
        spinning.current = false;
        findEgg("time");
      },
    });
  };

  return (
    // A playful extra: its hands can be spun.
    <group {...props} dispose={null} onClick={spin} {...hoverRing()}>
      <mesh
        name="Clock"
        geometry={nodes.Clock.geometry}
        material={materials["Table Top"]}
        position={[-5.563, 7.177, 0.288]}
        rotation={[Math.PI / 2, 0, -Math.PI / 4]}
        scale={0.671}
      />
      <mesh
        ref={minuteRef}
        name="MinuteHand"
        geometry={nodes.MinuteHand.geometry}
        material={handMaterial}
        position={[-5.52, 7.172, 0.337]}
        rotation={[3.011, -0.741, time.minuteRotation]}
        scale={[0.032, 0.181, 0.029]}
      />
      <mesh
        ref={hourRef}
        name="HourHand"
        geometry={nodes.HourHand.geometry}
        material={handMaterial}
        position={[-5.511, 7.172, 0.341]}
        rotation={[3.044, -0.756, time.hourRotation]}
        scale={[0.032, 0.158, 0.032]}
      />
    </group>
  );
}

useGLTF.preload(asset("/models/Clock.gltf"));
