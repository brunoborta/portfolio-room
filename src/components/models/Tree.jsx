import { useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Box3 } from "three";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { applyTwinkle, twinkleTime } from "../../lighting/lightmaps";
import { folder, useControls } from "../../utils/debugControls";
import { Placed } from "./Placed";
import { asset } from "../../utils/asset";
import { hoverRing } from "../../cursor/cursorTarget";
import { findEgg } from "../../eggs/eggStore";
import { SHAKE, applySway, shake, sway, tick } from "./sway";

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
// Clicked, it shakes: its top swings side to side and settles.
export function Tree(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Tree.gltf")
  );
  const materials = useLightmappedMaterials("Tree", gltfMaterials);
  const swaying = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(PARTS).map(([name, material]) => [
          name,
          applySway(
            name === "TreeBulbs"
              ? applyTwinkle(materials[material])
              : materials[material]
          ),
        ])
      ),
    [materials]
  );
  const treeRef = useRef();
  const camera = useThree((state) => state.camera);

  // The tree's height, from where it stands now, and the screen's sideways:
  // it sways across the view, whatever the camera's angle.
  const shakeTree = (event) => {
    event.stopPropagation();
    const { min, max } = new Box3().setFromObject(treeRef.current);
    sway.base.value = min.y;
    sway.height.value = max.y - min.y;
    sway.direction.value
      .setFromMatrixColumn(camera.matrixWorld, 0)
      .setY(0)
      .normalize();
    shake({ pivot, curve, lag, angle, frequency, damping });
    findEgg("shake");
  };

  useFrame((_, delta) => {
    twinkleTime.value += delta;
    tick(delta);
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
  const { pivot, curve, lag, angle, frequency, damping } = useControls({
    "Balanço da árvore": folder(
      {
        // How it shakes: where the bend starts (of the height), how it
        // grows, the top's delay (s), its bend (rad), swings a second, how
        // soon they die down.
        pivot: {
          value: SHAKE.pivot,
          min: 0,
          max: 0.95,
          step: 0.05,
          label: "pivô",
        },
        curve: {
          value: SHAKE.curve,
          min: 0.5,
          max: 4,
          step: 0.1,
          label: "curva",
        },
        lag: {
          value: SHAKE.lag,
          min: 0,
          max: 1,
          step: 0.01,
          label: "atraso",
        },
        angle: {
          value: SHAKE.angle,
          min: 0,
          max: 1.5,
          step: 0.05,
          label: "ângulo",
        },
        frequency: {
          value: SHAKE.frequency,
          min: 0.5,
          max: 8,
          step: 0.1,
          label: "frequência",
        },
        damping: {
          value: SHAKE.damping,
          min: 0.3,
          max: 6,
          step: 0.1,
          label: "amortecer",
        },
      },
      { collapsed: true }
    ),
  });
  const x = center.x + (along - out) * Math.SQRT1_2;
  const z = center.z + (along + out) * Math.SQRT1_2;

  return (
    <group
      {...props}
      ref={treeRef}
      dispose={null}
      onClick={shakeTree}
      {...hoverRing()}
    >
      <Placed center={center} x={x} y={y} z={z} degrees={degrees}>
        {Object.keys(PARTS).map((name) => {
          const node = nodes[name];
          return (
            <mesh
              key={name}
              name={name}
              geometry={node.geometry}
              material={swaying[name]}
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
