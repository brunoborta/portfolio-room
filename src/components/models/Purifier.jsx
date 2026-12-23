import { useGLTF } from "@react-three/drei";
import { findEgg } from "../../eggs/eggStore";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { SteamEffect } from "../effects/SteamEffect";
import { useMemo, useState } from "react";
import { useDebounced } from "../../hooks/useDebounced";
import { folder, useControls } from "../../utils/debugControls";
import { boxAround } from "./boxAround";
import { HitBox } from "./HitBox";
import { asset } from "../../utils/asset";

export function Purifier(props) {
  const [clicked, setClicked] = useState(false);
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Purifier.gltf")
  );
  const materials = useLightmappedMaterials("Purifier", gltfMaterials);

  const debounceHandleSteam = useDebounced(() => {
    if (!clicked) findEgg("purifier");
    setClicked(!clicked);
  }, 500);

  const placed = nodes.Purifier;
  const hit = useMemo(
    () => boxAround(nodes, ["Circle008", "Circle008_1", "Circle008_2"]),
    [nodes]
  );
  const { positionX, positionY, positionZ } = useControls({
    Purifier: folder(
      {
        positionX: {
          value: placed.position.x,
          min: -10,
          max: 100,
          step: 0.001,
        },
        positionY: {
          value: placed.position.y,
          min: -10,
          max: 100,
          step: 0.001,
        },
        positionZ: { value: placed.position.z, min: 0, max: 100, step: 0.001 },
      },
      { collapsed: true }
    ),
  });
  return (
    <>
      <group {...props} dispose={null}>
        <group
          name="Purifier"
          position={[positionX, positionY, positionZ]}
          rotation={placed.rotation}
          scale={placed.scale}
        >
          <HitBox box={hit} onClick={debounceHandleSteam} />
          <mesh
            name="Circle008"
            geometry={nodes.Circle008.geometry}
            material={materials["White.001"]}
          />
          <mesh
            name="Circle008_1"
            geometry={nodes.Circle008_1.geometry}
            material={materials["Air Purifier.001"]}
          />
          <mesh
            name="Circle008_2"
            geometry={nodes.Circle008_2.geometry}
            material={materials["Body GoXLR.001"]}
          />
        </group>
      </group>
      {/* Always mounted: turned off, it stops puffing and lets the steam
          in the air rise out instead of cutting it. */}
      <SteamEffect count={50} isOn={clicked} />
    </>
  );
}

useGLTF.preload(asset("/models/Purifier.gltf"));
