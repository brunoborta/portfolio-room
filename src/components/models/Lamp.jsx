import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";

// The tall floor lamp in the back corner. It is built by the bake script
// (tools/blender/build_bake_scene.py), and its shade glows at night.
export function Lamp(props) {
  const { nodes, materials: gltfMaterials } = useGLTF("/models/Lamp.gltf");
  const materials = useLightmappedMaterials("Lamp", gltfMaterials);

  return (
    <group {...props} dispose={null}>
      <mesh
        name="LampBase"
        geometry={nodes.LampBase.geometry}
        material={materials["Lamp Metal"]}
        position={nodes.LampBase.position}
      />
      <mesh
        name="LampPole"
        geometry={nodes.LampPole.geometry}
        material={materials["Lamp Metal"]}
        position={nodes.LampPole.position}
      />
      <mesh
        name="LampShade"
        geometry={nodes.LampShade.geometry}
        material={materials["Lamp Shade"]}
        position={nodes.LampShade.position}
      />
    </group>
  );
}

useGLTF.preload("/models/Lamp.gltf");
