import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { applyTwinkle, twinkleTime } from "../../lighting/lightmaps";
import { folder, useControls } from "leva";
import { Placed } from "./Placed";
import { asset } from "../../utils/asset";

// Mesh name in Tree.gltf → material name.
const PARTS = {
  TreeTrunk: "Tree Trunk",
  TreeBranches: "Tree Branches",
  TreeStar: "Tree Star",
  TreeOrnamentsYellow: "Ornament Yellow",
  TreeOrnamentsNavy: "Ornament Navy",
  TreeOrnamentsLilac: "Ornament Lilac",
  TreeBulbs: "Tree Bulbs",
};

// The holiday tree in the bike's corner, built by the bake script
// (tools/blender/build_bake_scene.py). Its bulbs glow and twinkle at night.
export function Tree(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Tree.gltf")
  );
  const materials = useLightmappedMaterials("Tree", gltfMaterials);
  const bulbs = useMemo(
    () => applyTwinkle(materials["Tree Bulbs"]),
    [materials]
  );

  useFrame((_, delta) => {
    twinkleTime.value += delta;
  });

  const center = nodes.TreeTrunk.position;
  // The foam wall runs diagonally, so moving along it takes x and z
  // together: the panel moves the tree along the wall and out from it.
  const { along, out, y, degrees } = useControls({
    Árvore: folder(
      {
        along: { value: 0, min: -2, max: 2, step: 0.01, label: "na parede" },
        out: { value: 0, min: -1, max: 1, step: 0.01, label: "da parede" },
        // Height above where it stands now; 0 keeps it on the floor.
        y: { value: 0, min: -1, max: 1, step: 0.01 },
        degrees: { value: 0, min: -180, max: 180, step: 1 },
      },
      { collapsed: true }
    ),
  });
  const x = center.x + (along - out) * Math.SQRT1_2;
  const z = center.z + (along + out) * Math.SQRT1_2;

  return (
    <group {...props} dispose={null}>
      <Placed center={center} x={x} y={y} z={z} degrees={degrees}>
        {Object.entries(PARTS).map(([name, material]) => {
          const node = nodes[name];
          return (
            <mesh
              key={name}
              name={name}
              geometry={node.geometry}
              material={name === "TreeBulbs" ? bulbs : materials[material]}
              position={node.position}
              rotation={node.rotation}
              scale={node.scale}
            />
          );
        })}
      </Placed>
    </group>
  );
}
