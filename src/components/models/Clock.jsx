import { useEffect, useMemo, useState } from "react";
import { useGLTF } from "@react-three/drei";
import { MeshBasicMaterial } from "three";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { shadeByNight } from "../../lighting/lightmaps";
import { materialColor } from "../../lighting/roomMaterials";
import { asset } from "../../utils/asset";

function clockHands() {
  const now = new Date();
  const hours = now.getHours() % 12; // Convert to 12-hour format
  const minutes = now.getMinutes();

  return {
    hourRotation: (hours + minutes / 60) * (Math.PI / 6), // 30 degrees per hour
    minuteRotation: minutes * (Math.PI / 30), // 6 degrees per minute
  };
}

export function Clock(props) {
  const [time, setTime] = useState(clockHands);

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
    const interval = setInterval(() => setTime(clockHands()), 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <group {...props} dispose={null}>
      <mesh
        name="Clock"
        geometry={nodes.Clock.geometry}
        material={materials["Table Top"]}
        position={[-5.563, 7.177, 0.288]}
        rotation={[Math.PI / 2, 0, -Math.PI / 4]}
        scale={0.671}
      />
      <mesh
        name="MinuteHand"
        geometry={nodes.MinuteHand.geometry}
        material={handMaterial}
        position={[-5.52, 7.172, 0.337]}
        rotation={[3.011, -0.741, time.minuteRotation]}
        scale={[0.032, 0.181, 0.029]}
      />
      <mesh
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
