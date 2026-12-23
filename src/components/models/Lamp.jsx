import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";

// Mesh name in Lamp.gltf → material name.
const PARTS = {
  LampBase: "Lamp Metal",
  LampPole: "Lamp Metal",
  LampShade: "Lamp Shade",
  SmallLampBase: "Lamp Metal",
  SmallLampPole: "Lamp Metal",
  SmallLampShade: "Lamp Shade",
};

// The tall floor lamp in the back corner and the small one on the drawer.
// Both are modelled in tools/blender/room-source.blend, and their shades
// glow at night.
export function Lamp(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Lamp.gltf")
  );
  const materials = useLightmappedMaterials("Lamp", gltfMaterials);

  return (
    <group {...props} dispose={null}>
      {Object.entries(PARTS).map(([name, material]) => (
        <mesh
          key={name}
          name={name}
          geometry={nodes[name].geometry}
          material={materials[material]}
          position={nodes[name].position}
        />
      ))}
    </group>
  );
}

useGLTF.preload(asset("/models/Lamp.gltf"));
