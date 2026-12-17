import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { applyTwinkle, twinkleTime } from "../../lighting/lightmaps";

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

  return (
    <group {...props} dispose={null}>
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
    </group>
  );
}
