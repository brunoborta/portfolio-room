import { useGLTF } from "@react-three/drei";
import { findEgg } from "../../eggs/eggStore";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Box3, MeshBasicMaterial, Vector3 } from "three";
import { shadeByNight } from "../../lighting/lightmaps";
import { materialColor } from "../../lighting/roomMaterials";
import { useWaveSurfer } from "../../hooks/useWaveSurfer";
import { useDebounced } from "../../hooks/useDebounced";
import { useAudioBadge } from "../../hooks/useAudioBadge";
import { useShowBadge } from "../../hooks/useShowBadge";
import { folder, useControls } from "../../utils/debugControls";
import { Placed } from "./Placed";
import { hoverRing } from "../../cursor/cursorTarget";
import { asset } from "../../utils/asset";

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

// The box around the gramophone's body, in the stand's space: where the
// gramophone is hovered and clicked. Solid, so the pointer doesn't drop it in
// the gaps between the horn and the case. The stand beneath and the crank
// sticking out aren't part of it.
function gramophoneBox(nodes) {
  const box = new Box3();
  for (const name of Object.keys(BODY)) {
    const { geometry } = nodes[name];
    geometry.computeBoundingBox();
    nodes[name].updateMatrix();
    box.union(geometry.boundingBox.clone().applyMatrix4(nodes[name].matrix));
  }
  return {
    size: box.getSize(new Vector3()).toArray(),
    position: box.getCenter(new Vector3()).toArray(),
  };
}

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
            new MeshBasicMaterial({ color: materialColor(material, true) }),
            0.45
          ),
        ])
      ),
    []
  );
  const hit = useMemo(() => gramophoneBox(nodes), [nodes]);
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
          <group onClick={debouncePlay} {...hoverRing()}>
            <mesh position={hit.position} visible={false}>
              <boxGeometry args={hit.size} />
            </mesh>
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
