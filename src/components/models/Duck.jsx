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

const COLORS = { body: "#F2C230", beak: "#F07A1A", eye: "#16161C" };

// The rubber duck, standing on y = 0 and facing +x; `size` scales it. It
// only answers the pointer while `active`, so a duck put away never does.
export function Duck({ size = 1, active = true, night = NIGHT, ...props }) {
  const duckRef = useRef();
  const { isLight } = useTheme();
  const [pressed] = useState(() => streak(PRESSURE.count, PRESSURE.gap));

  const materials = useMemo(() => {
    const matcap = sphereShading();
    return Object.fromEntries(
      Object.keys(COLORS).map((part) => [
        part,
        applyDimmer(new MeshMatcapMaterial({ matcap })),
      ])
    );
  }, []);

  useLayoutEffect(() => {
    for (const [part, material] of Object.entries(materials)) {
      material.color.set(COLORS[part]);
      if (!isLight) material.color.multiply(night);
    }
  }, [materials, isLight, night]);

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
    <group {...props} scale={size} dispose={null}>
      <group {...(active ? { onClick: squeeze, ...hoverRing() } : {})}>
        <mesh position={HIT.position} visible={false}>
          <boxGeometry args={HIT.size} />
        </mesh>
        <group ref={duckRef}>
          {/* Body: a squashed ball, its tail tipped up at the back. */}
          <mesh
            material={materials.body}
            position={[0, 0.45, 0]}
            scale={[1.25, 0.85, 1]}
          >
            <sphereGeometry args={[0.6, 32, 24]} />
          </mesh>
          <mesh
            material={materials.body}
            position={[-0.72, 0.72, 0]}
            rotation={[0, 0, 0.9]}
            scale={[0.55, 0.3, 0.45]}
          >
            <sphereGeometry args={[0.5, 24, 16]} />
          </mesh>
          <mesh material={materials.body} position={[0.38, 1.05, 0]}>
            <sphereGeometry args={[0.38, 32, 24]} />
          </mesh>
          <mesh
            material={materials.beak}
            position={[0.74, 0.98, 0]}
            scale={[1, 0.38, 0.8]}
          >
            <sphereGeometry args={[0.2, 24, 16]} />
          </mesh>
          {/* Eyes on the head's surface, one each side, half sticking out. */}
          {[0.22, -0.22].map((side) => (
            <mesh
              key={side}
              material={materials.eye}
              position={[0.62, 1.17, side]}
            >
              <sphereGeometry args={[0.08, 16, 12]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
