import { useGLTF } from "@react-three/drei";
import { findEgg } from "../../eggs/eggStore";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MeshBasicMaterial } from "three";
import { boxAround } from "./boxAround";
import { shadeByNight } from "../../lighting/lightmaps";
import { useWaveSurfer } from "../../hooks/useWaveSurfer";
import { useDebounced } from "../../hooks/useDebounced";
import { useAudioBadge } from "../../hooks/useAudioBadge";
import { useShowBadge } from "../../hooks/useShowBadge";
import { folder, useControls } from "../../utils/debugControls";
import { Placed } from "./Placed";
import { HitBox } from "./HitBox";
import { asset } from "../../utils/asset";

// Mesh name in Player.gltf → material name. The record player is modelled
// in tools/blender/room-source.blend.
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
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Player.gltf")
  );
  const materials = useLightmappedMaterials("Player", gltfMaterials);
  // The crank turns while it plays, so its light can't be baked (the bake
  // leaves it out): flat colors, dimmed at night.
  const crankMaterials = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(CRANK).map(([name, material]) => [
          name,
          shadeByNight(
            new MeshBasicMaterial({ color: gltfMaterials[material].color }),
            0.45
          ),
        ])
      ),
    [gltfMaterials]
  );
  // The gramophone's body, not the stand beneath or the crank sticking out.
  const hit = useMemo(() => boxAround(nodes, Object.keys(BODY)), [nodes]);
  const { isPlaying, handlePlayPause } = useWaveSurfer();

  useFrame(() => {
    if (isPlaying) {
      crankRef.current.rotation.x -= 0.1;
    }
  });

  const hideShowContainer = () => {
    if (!isPlaying) findEgg("record");
    showHideBadge(audioBadgeRef.current, isPlaying, handlePlayPause);
  };

  const debouncePlay = useDebounced(hideShowContainer, 500);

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
    <group {...props} dispose={null}>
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
          <group>
            <HitBox box={hit} onClick={debouncePlay} />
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
          </group>
          {/* Both crank parts share one origin on the axle, which is their
          local x: the inner group turns them about it. Outside the clicked
          group: it turns while playing, but isn't clicked. */}
          <group
            position={crank.position}
            rotation={crank.rotation}
            scale={crank.scale}
          >
            <group ref={crankRef}>
              {Object.keys(CRANK).map((name) => (
                <mesh
                  key={name}
                  name={name}
                  geometry={nodes[name].geometry}
                  material={crankMaterials[name]}
                />
              ))}
            </group>
          </group>
        </Placed>
      </Placed>
    </group>
  );
}

useGLTF.preload(asset("/models/Player.gltf"));
