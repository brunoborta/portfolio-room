import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { useWaveSurfer } from "../../hooks/useWaveSurfer";
import _ from "lodash";
import { useAudioBadge } from "../../hooks/useAudioBadge";
import { useShowBadge } from "../../hooks/useShowBadge";
import { folder, useControls } from "leva";
import { Placed } from "./Placed";

// Mesh name in Player.gltf → material name. The record player is built by
// the bake script (tools/blender/build_bake_scene.py) from the original
// gramophone in tools/blender/sources.
const BODY = {
  PlayerCase: "Earth",
  PlayerHorn: "Gold",
  PlayerMetal: "Silver",
  PlayerRecord: "Black",
  PlayerLabel: "White.002",
};
const CRANK = { PlayerCrankArm: "Silver", PlayerCrankHandle: "Earth" };

export function Player(props) {
  const { audioBadgeRef } = useAudioBadge();
  const showHideBadge = useShowBadge();
  const crankRef = useRef();
  const { nodes, materials: gltfMaterials } = useGLTF("/models/Player.gltf");
  const materials = useLightmappedMaterials("Player", gltfMaterials);
  const { isPlaying, handlePlayPause } = useWaveSurfer();

  useFrame(() => {
    if (isPlaying) {
      crankRef.current.rotation.x -= 0.1;
    }
  });

  const hideShowContainer = () => {
    showHideBadge(audioBadgeRef.current, isPlaying, handlePlayPause);
  };

  const debouncePlay = _.debounce(hideShowContainer, 500, {
    leading: true,
    trailing: false,
  });

  // Both the stand and the gramophone sit on the stand's top center.
  const center = nodes.PlayerCase.position;
  const { x, z, degrees, gramophoneDegrees } = useControls({
    Vitrola: folder(
      {
        x: { value: center.x, step: 0.01 },
        z: { value: center.z, step: 0.01 },
        degrees: { value: 0, min: -180, max: 180, step: 1, label: "móvel" },
        gramophoneDegrees: {
          value: 0,
          min: -180,
          max: 180,
          step: 1,
          label: "vitrola",
        },
      },
      { collapsed: true }
    ),
  });
  const stand = nodes.PlayerStand;
  const crank = nodes.PlayerCrankArm;
  return (
    <group {...props} dispose={null} onClick={debouncePlay}>
      <Placed center={center} x={x} z={z} degrees={degrees}>
        <mesh
          name="PlayerStand"
          geometry={stand.geometry}
          material={materials["Table Top"]}
          position={stand.position}
          rotation={stand.rotation}
          scale={stand.scale}
        />
        <Placed
          center={center}
          x={center.x}
          z={center.z}
          degrees={gramophoneDegrees}
        >
          {Object.entries(BODY).map(([name, material]) => {
            const node = nodes[name];
            return (
              <mesh
                key={name}
                name={name}
                geometry={node.geometry}
                material={materials[material]}
                position={node.position}
                rotation={node.rotation}
                scale={node.scale}
              />
            );
          })}
          {/* Both crank parts share one origin on the axle, which is their
          local x: the inner group turns them about it. */}
          <group
            position={crank.position}
            rotation={crank.rotation}
            scale={crank.scale}
          >
            <group ref={crankRef}>
              {Object.entries(CRANK).map(([name, material]) => (
                <mesh
                  key={name}
                  name={name}
                  geometry={nodes[name].geometry}
                  material={materials[material]}
                />
              ))}
            </group>
          </group>
        </Placed>
      </Placed>
    </group>
  );
}

useGLTF.preload("/models/Player.gltf");
