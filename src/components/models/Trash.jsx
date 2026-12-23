import { useRef } from "react";
import { useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { roomClick } from "../desk/roomClick";
import { findEgg } from "../../eggs/eggStore";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";

// The lid's hinge, in the bin's own space: the back edge of the lid (the
// pedal is at the front, +z).
const HINGE = [0, 0.43, -0.377];
const OPEN = -1.1;

// A pedal bin: a click steps on the pedal, the lid flips up and falls back.
export function Trash(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Trash.gltf")
  );
  const materials = useLightmappedMaterials("Trash", gltfMaterials);
  const lidRef = useRef();
  const pedalRef = useRef();

  const open = () => {
    findEgg("bin");
    gsap
      .timeline({ overwrite: true })
      .to(pedalRef.current.position, { y: -0.06, duration: 0.12 })
      .to(
        lidRef.current.rotation,
        { x: OPEN, duration: 0.3, ease: "back.out(2)" },
        0
      )
      .to(
        lidRef.current.rotation,
        { x: 0, duration: 0.6, ease: "bounce.out" },
        1.2
      )
      .to(pedalRef.current.position, { y: 0, duration: 0.2 }, 1.2);
  };

  return (
    <group {...props} dispose={null}>
      <group
        position={nodes.TrashCan.position}
        rotation={nodes.TrashCan.rotation}
        scale={nodes.TrashCan.scale}
        {...roomClick(open)}
      >
        <group position={HINGE}>
          <group ref={lidRef}>
            <mesh
              position={HINGE.map((v) => -v)}
              geometry={nodes.Cube007.geometry}
              material={materials["Lid Trash"]}
            />
          </group>
        </group>
        <mesh
          ref={pedalRef}
          geometry={nodes.Cube007_1.geometry}
          material={materials["Trash Pedal"]}
        />
        <mesh geometry={nodes.Cube007_2.geometry} material={materials.White} />
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Trash.gltf"));
