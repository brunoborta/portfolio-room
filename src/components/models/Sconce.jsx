import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";

// Mesh name in Sconce.gltf → material name.
const PARTS = {
  SconcePlate: "Sconce Metal",
  SconceArm: "Sconce Metal",
  SconceShade: "Sconce Metal",
  SconceBulb: "Sconce Bulb",
};

// The wall sconce above the clock, built by the bake script
// (tools/blender/build_bake_scene.py). At night it lights the clock.
export function Sconce(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Sconce.gltf")
  );
  const materials = useLightmappedMaterials("Sconce", gltfMaterials);

  return (
    <group {...props} dispose={null}>
      {Object.entries(PARTS).map(([name, material]) => {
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
  );
}

useGLTF.preload(asset("/models/Sconce.gltf"));
