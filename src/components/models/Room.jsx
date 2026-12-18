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
        position={[-0.345, 0.516, 1.047]}
        rotation={[0, Math.PI / 4, 0]}
        scale={0.671}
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
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Room.gltf"));
