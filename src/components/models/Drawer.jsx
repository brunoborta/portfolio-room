import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { folder, useControls } from "leva";
import { asset } from "../../utils/asset";

export function Drawer(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Drawer.gltf")
  );
  const materials = useLightmappedMaterials("Drawer", gltfMaterials);

  const { positionX, positionY, positionZ } = useControls({
    Drawer: folder(
      {
        positionX: { value: -4.974, min: -10, max: 100, step: 0.001 },
        positionY: { value: 2.486, min: -10, max: 100, step: 0.001 },
        positionZ: { value: 1.617, min: 0, max: 100, step: 0.001 },
      },
      { collapsed: true }
    ),
  });
  return (
    <group {...props} dispose={null}>
      <group
        name="drawer"
        position={[positionX, positionY, positionZ]}
        rotation={[0, Math.PI / 4, 0]}
        // Wider and deeper than modelled, so the small lamp fits beside the
        // air purifier; it can't grow taller under the desk's top.
        scale={[0.778, 0.671, 0.919]}
      >
        <mesh
          name="Cube011"
          geometry={nodes.Cube011.geometry}
          material={materials["Table Top"]}
        />
        <mesh
          name="Cube011_1"
          geometry={nodes.Cube011_1.geometry}
          material={materials.White}
        />
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Drawer.gltf"));
