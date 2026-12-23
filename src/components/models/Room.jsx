import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";

// The room shell. Its light, day and night, is baked (src/lighting).
export function Room(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Room.gltf")
  );
  const materials = useLightmappedMaterials("Room", gltfMaterials);

  return (
    <group {...props} dispose={null}>
      <group
        position={nodes.Room.position}
        rotation={nodes.Room.rotation}
        scale={nodes.Room.scale}
      >
        <mesh geometry={nodes.Cube013.geometry} material={materials.Floor} />
        <mesh geometry={nodes.Cube013_1.geometry} material={materials.Wall} />
        <mesh
          geometry={nodes.Cube013_2.geometry}
          material={materials["Foam Black"]}
        />
        <mesh
          geometry={nodes.Cube013_3.geometry}
          material={materials["Foam Yellow"]}
        />
        <mesh
          geometry={nodes.Cube013_4.geometry}
          material={materials.Curtains}
        />
        <mesh geometry={nodes.Cube013_5.geometry} material={materials.basic} />
        <mesh geometry={nodes.Cube013_6.geometry} material={materials.Carpet} />
        {/* The curtain rod's brackets and rings. */}
        <mesh
          geometry={nodes.Cube013_7.geometry}
          material={materials["Sconce Metal"]}
        />
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Room.gltf"));
