import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { applyTwinkle, twinkleTime } from "../../lighting/lightmaps";
import { folder, useControls } from "leva";
import { Placed } from "./Placed";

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
  const { nodes, materials: gltfMaterials } = useGLTF("/models/Tree.gltf");
  const materials = useLightmappedMaterials("Tree", gltfMaterials);
  const bulbs = useMemo(
    () => applyTwinkle(materials["Tree Bulbs"]),
    [materials]
  );

  useFrame((_, delta) => {
    twinkleTime.value += delta;
  });

  const center = nodes.TreeTrunk.position;
  const place = useControls({
    Árvore: folder(
      {
        x: {
          value: center.x,
          min: center.x - 1.5,
          max: center.x + 1.5,
          step: 0.01,
        },
        // Height above where it stands now; 0 keeps it on the floor.
        y: { value: 0, min: -1, max: 1, step: 0.01 },
        z: {
          value: center.z,
          min: center.z - 1.5,
          max: center.z + 1.5,
          step: 0.01,
        },
        degrees: { value: 0, min: -180, max: 180, step: 1 },
      },
      { collapsed: true }
    ),
  });

  return (
    <group {...props} dispose={null}>
      <Placed center={center} {...place}>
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
