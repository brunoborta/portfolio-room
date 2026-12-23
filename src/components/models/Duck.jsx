import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MeshMatcapMaterial } from "three";
import gsap from "gsap";
import { findEgg } from "../../eggs/eggStore";
import { streak } from "../../eggs/streak";
import { quack } from "../../eggs/quack";
import { hoverRing } from "../../cursor/cursorTarget";
import { useTheme } from "../../hooks/useTheme";
import { NIGHT, sphereShading } from "./shading";
import { applyDimmer } from "../../lighting/lightmaps";

// Where the duck is clicked: a box around it that the squeeze doesn't shrink,
// so a quick second click on its head still finds it.
const HIT = { size: [1.9, 1.45, 1.2], position: [-0.05, 0.72, 0] };

// Squeezed this many times, each within the gap of the last: Under Pressure.
const PRESSURE = { count: 10, gap: 1500 };

// The duck's parts in Drawer.gltf, and the glTF material each is painted in.
const PARTS = {
  DuckBody: "Duck Body",
  DuckTail: "Duck Body",
  DuckHead: "Duck Body",
  DuckBeak: "Duck Beak",
  DuckEyeL: "Duck Eye",
  DuckEyeR: "Duck Eye",
};

// The rubber duck, standing on y = 0 and facing +x, from Drawer.gltf: its
// parts are `nodes`, its colors `gltfMaterials`. It only answers the pointer
// while `active`, so a duck put away never does.
export function Duck({
  nodes,
  gltfMaterials,
  active = true,
  night = NIGHT,
  ...props
}) {
  const duckRef = useRef();
  const isLight = useTheme((s) => s.lit);
  const [pressed] = useState(() => streak(PRESSURE.count, PRESSURE.gap));

  const materials = useMemo(() => {
    const matcap = sphereShading();
    return Object.fromEntries(
      [...new Set(Object.values(PARTS))].map((name) => [
        name,
        applyDimmer(new MeshMatcapMaterial({ matcap })),
      ])
    );
  }, []);

  useLayoutEffect(() => {
    for (const [name, material] of Object.entries(materials)) {
      material.color.copy(gltfMaterials[name].color);
      if (!isLight) material.color.multiply(night);
    }
  }, [materials, gltfMaterials, isLight, night]);

  // Each click: a quack, and the duck is squeezed and springs back.
  const squeeze = useCallback(
    (event) => {
      event.stopPropagation();
      quack();
      findEgg("duck");
      if (pressed(performance.now())) findEgg("pressure");
      const scale = duckRef.current.scale;
      gsap
        .timeline({ overwrite: true })
        .to(scale, { x: 1.15, y: 0.75, z: 1.15, duration: 0.08 })
        .to(scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.6,
          ease: "elastic.out(1.2,0.35)",
        });
    },
    [pressed]
  );

  return (
    // A playful extra: it quacks.
    <group {...props} dispose={null}>
      <group {...(active ? { onClick: squeeze, ...hoverRing() } : {})}>
        <mesh position={HIT.position} visible={false}>
          <boxGeometry args={HIT.size} />
        </mesh>
        <group ref={duckRef}>
          {Object.entries(PARTS).map(([part, material]) => (
            <mesh
              key={part}
              geometry={nodes[part].geometry}
              position={nodes[part].position}
              rotation={nodes[part].rotation}
              scale={nodes[part].scale}
              material={materials[material]}
            />
          ))}
        </group>
      </group>
    </group>
  );
}
