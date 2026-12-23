import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGLTF } from "@react-three/drei";
import { MeshBasicMaterial } from "three";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { shadeByNight } from "../../lighting/lightmaps";
import { asset } from "../../utils/asset";
import { boxAround } from "./boxAround";
import { HitBox } from "./HitBox";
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
        new MeshBasicMaterial({ color: gltfMaterials["Clock Hand"].color }),
        0.6
      ),
    [gltfMaterials]
  );
  // The face and its hands, so the ring holds still while they turn.
  const hit = useMemo(
    () => boxAround(nodes, ["Clock", "MinuteHand", "HourHand"]),
    [nodes]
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
    findEgg("time");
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
      },
    });
  };

  return (
    // A playful extra: its hands can be spun.
    <group {...props} dispose={null}>
      <HitBox box={hit} onClick={spin} />
      <mesh
        name="Clock"
        geometry={nodes.Clock.geometry}
        material={materials["Table Top"]}
        position={nodes.Clock.position}
        rotation={nodes.Clock.rotation}
        scale={nodes.Clock.scale}
      />
      <mesh
        ref={minuteRef}
        name="MinuteHand"
        geometry={nodes.MinuteHand.geometry}
        material={handMaterial}
        position={nodes.MinuteHand.position}
        rotation={[
          nodes.MinuteHand.rotation.x,
          nodes.MinuteHand.rotation.y,
          time.minuteRotation,
        ]}
        scale={nodes.MinuteHand.scale}
      />
      <mesh
        ref={hourRef}
        name="HourHand"
        geometry={nodes.HourHand.geometry}
        material={handMaterial}
        position={nodes.HourHand.position}
        rotation={[
          nodes.HourHand.rotation.x,
          nodes.HourHand.rotation.y,
          time.hourRotation,
        ]}
        scale={nodes.HourHand.scale}
      />
    </group>
  );
}

useGLTF.preload(asset("/models/Clock.gltf"));
