import { useGLTF } from "@react-three/drei";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import Screens from "../desk/Screens";
import CristoTarget from "../desk/CristoTarget";
import { asset } from "../../utils/asset";

export function Table(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Table.gltf")
  );
  const materials = useLightmappedMaterials("Table", gltfMaterials);

  return (
    <group {...props} dispose={null}>
      <group
        name="Table"
        position={[-2.999, 3.043, -0.605]}
        rotation={[0, Math.PI / 4, 0]}
        scale={0.671}
      >
        <mesh
          name="Cube002"
          geometry={nodes.Cube002.geometry}
          material={materials["Table Top"]}
        />
        <mesh
          name="Cube002_1"
          geometry={nodes.Cube002_1.geometry}
          material={materials.basic}
        />
        <mesh
          name="Cube002_2"
          geometry={nodes.Cube002_2.geometry}
          material={materials["Table Leg Black"]}
        />
        <mesh
          name="Cube002_3"
          geometry={nodes.Cube002_3.geometry}
          material={materials.Keyboard}
        />
        <mesh
          name="Cube002_4"
          geometry={nodes.Cube002_4.geometry}
          material={materials["Highlight Key"]}
        />
        <mesh
          name="Cube002_5"
          geometry={nodes.Cube002_5.geometry}
          material={materials["Normal Key"]}
        />
        <mesh
          name="Cube002_6"
          geometry={nodes.Cube002_6.geometry}
          material={materials["Orange Key"]}
        />
        <mesh
          name="Cube002_7"
          geometry={nodes.Cube002_7.geometry}
          material={materials["Scroll Wheel"]}
        />
        <mesh
          name="Cube002_8"
          geometry={nodes.Cube002_8.geometry}
          material={materials["Body Camera"]}
        />
        <mesh
          name="Cube002_9"
          geometry={nodes.Cube002_9.geometry}
          material={materials["Handle Camera"]}
        />
        <mesh
          name="Cube002_10"
          geometry={nodes.Cube002_10.geometry}
          material={materials.Lens}
        />
        <mesh
          name="Cube002_11"
          geometry={nodes.Cube002_11.geometry}
          material={materials.Volume}
        />
        <mesh
          name="Cube002_12"
          geometry={nodes.Cube002_12.geometry}
          material={materials["Body GoXLR"]}
        />
        <mesh
          name="Cube002_13"
          geometry={nodes.Cube002_13.geometry}
          material={materials["Red Button GoXLR"]}
        />
        <mesh
          name="Cube002_14"
          geometry={nodes.Cube002_14.geometry}
          material={materials["Green Button GoXLR"]}
        />
        <mesh
          name="Cube002_15"
          geometry={nodes.Cube002_15.geometry}
          material={materials.Light}
        />
        <Screens nodes={nodes} />
        <CristoTarget />
        <mesh
          name="Cube002_18"
          geometry={nodes.Cube002_18.geometry}
          material={materials.coaster}
        />
        <mesh
          name="Cube002_19"
          geometry={nodes.Cube002_19.geometry}
          material={materials["microfone foam"]}
        />
        <mesh
          name="Cube002_20"
          geometry={nodes.Cube002_20.geometry}
          material={materials.Mousepad}
        />
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Table.gltf"));
