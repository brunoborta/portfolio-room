import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";

export function Bike(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Bike.gltf")
  );
  const materials = useLightmappedMaterials("Bike", gltfMaterials);
  return (
    <group {...props} dispose={null}>
      <group
        position={nodes.bike.position}
        rotation={nodes.bike.rotation}
        scale={nodes.bike.scale}
      >
        <mesh
          geometry={nodes.Mesh007.geometry}
          material={materials["Body Bike"]}
        />
        <mesh
          geometry={nodes.Mesh007_1.geometry}
          material={materials["Chain Bike"]}
        />
        <mesh
          geometry={nodes.Mesh007_2.geometry}
          material={materials["Seat Bike"]}
        />
        <mesh
          geometry={nodes.Mesh007_3.geometry}
          material={materials["Tires Bike"]}
        />
        <mesh
          geometry={nodes.Mesh007_4.geometry}
          material={materials["Radius Bike"]}
        />
        <mesh
          geometry={nodes.Mesh007_5.geometry}
          material={materials["Feet Bike"]}
        />
      </group>
    </group>
  );
}

// No preload: during the holidays the tree takes its place and the bike is
// never downloaded (src/lighting/season.js).
