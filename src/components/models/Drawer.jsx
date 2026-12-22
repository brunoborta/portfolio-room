import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGLTF } from "@react-three/drei";
import { Color, MeshBasicMaterial, MeshMatcapMaterial } from "three";
import { splitByHeight } from "./splitByHeight";
import gsap from "gsap";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { folder, useControls } from "../../utils/debugControls";
import { asset } from "../../utils/asset";
import { hoverRing } from "../../cursor/cursorTarget";
import { useTheme } from "../../hooks/useTheme";
import { useIntro } from "../../hooks/useIntro";
import { Duck } from "./Duck";
import { loadQuack } from "../../eggs/quack";
import { sphereShading, topGlow } from "./shading";
import { applyDimmer } from "../../lighting/lightmaps";

// Wider and deeper than modelled, so the small lamp fits beside the air
// purifier; it can't grow taller under the desk's top.
const SCALE = [0.778, 0.671, 0.919];

// The top drawer, in the model's own units. Its front is cut out of the
// modelled fronts (one mesh for all four) and slides out, its baked light
// with it; behind it a tray, made here, holds the duck. The front is the
// panel from y -0.27 to 0.27, from z 0.685 back to its face at 0.755.
const TOP_FRONT_BELOW = -0.3;
const OUT = 0.85;
const TRAY = [
  // [width, height, depth, x, y, z]
  [1.46, 0.03, 1, 0, -0.2, 0.185],
  [0.03, 0.35, 1, 0.715, -0.04, 0.185],
  [0.03, 0.35, 1, -0.715, -0.04, 0.185],
  [1.46, 0.35, 0.03, 0, -0.04, -0.3],
];
// The furniture stops the pointer: R3F only tests objects that listen, so
// without this the duck would answer through the wood. Only the duck's own
// visible part turns the cursor.
const stop = (event) => event.stopPropagation();
const BLOCK = { onPointerOver: stop, onPointerMove: stop, onClick: stop };

// A warm white LED strip along the top of the opening, under the wood: off
// by day, it lights the drawer at night (the colors below are what it lights).
const STRIP = [1.5, 0.025, 0.05, 0, 0.232, 0.715];
const LED = { day: "#D6D2DE", night: "#FFE7B8" };
const INSIDE = { day: "#CFCBD8", night: "#B9A68B" };
// The furniture's inside, where the front was: a shade darker; at night lit
// from the strip down.
const HOLE = { day: "#8F8A9C", night: "#D9BE92" };
// The duck, under the strip at night.
const DUCK_NIGHT = new Color("#D8C4A4");
// Where the drawer is clicked: a solid box over its front and handle, that
// slides with it. Solid, so the pointer doesn't drop it in the gaps between
// the fronts, and small, so the ring around it stays the drawer's size.
const HANDLE_BOX = [1.6, 0.54, 0.16, 0, 0, 0.762];

export function Drawer(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Drawer.gltf")
  );
  const materials = useLightmappedMaterials("Drawer", gltfMaterials);
  const { isLight } = useTheme();
  const slideRef = useRef();
  const [open, setOpen] = useState(false);
  // The hole over the modelled front, while the drawer is out.
  const [hole, setHole] = useState(false);

  // The duck's quack is small: it comes in with the song, once the room has
  // loaded, so the first squeeze sounds at once.
  const loadingCompleted = useIntro((s) => s.loadingCompleted);
  useEffect(() => {
    if (loadingCompleted) loadQuack();
  }, [loadingCompleted]);

  // The modelled fronts, the top one apart so it can slide.
  const fronts = useMemo(
    () => splitByHeight(nodes.Cube011_1.geometry, TOP_FRONT_BELOW),
    [nodes]
  );

  const tray = useMemo(() => {
    const matcap = sphereShading();
    return {
      inside: applyDimmer(new MeshMatcapMaterial({ matcap })),
      hole: applyDimmer(new MeshBasicMaterial()),
      // A light: it stays on when the room is dimmed.
      led: new MeshBasicMaterial({ toneMapped: false }),
      glow: topGlow(),
    };
  }, []);

  useLayoutEffect(() => {
    const time = isLight ? "day" : "night";
    tray.inside.color.set(INSIDE[time]);
    tray.hole.color.set(HOLE[time]);
    tray.hole.map = isLight ? null : tray.glow;
    tray.hole.needsUpdate = true;
    tray.led.color.set(LED[time]);
  }, [tray, isLight]);

  // Each click on the drawer's front opens it, or shuts it.
  const toggle = useCallback(
    (event) => {
      event.stopPropagation();
      const opening = !open;
      setOpen(opening);
      if (opening) setHole(true);
      gsap.to(slideRef.current.position, {
        z: opening ? OUT * SCALE[2] : 0,
        duration: opening ? 0.7 : 0.5,
        ease: opening ? "back.out(1.4)" : "power2.in",
        overwrite: true,
        onComplete: () => {
          if (!opening) setHole(false);
        },
      });
    },
    [open]
  );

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
    // A playful extra: its top drawer opens, with a rubber duck inside.
    <group {...props} dispose={null}>
      <group
        position={[positionX, positionY, positionZ]}
        rotation={[0, Math.PI / 4, 0]}
      >
        <group name="drawer" scale={SCALE}>
          <mesh
            name="Cube011"
            {...BLOCK}
            geometry={nodes.Cube011.geometry}
            material={materials["Table Top"]}
          />
          <mesh
            name="Cube011_1"
            geometry={fronts.below}
            {...BLOCK}
            material={materials.White}
          />
          {/* Just behind the front, so it shows only where the front was. */}
          <mesh material={tray.hole} position={[0, 0, 0.688]} visible={hole}>
            <planeGeometry args={[1.57, 0.54]} />
          </mesh>
          <mesh material={tray.led} position={STRIP.slice(3)} visible={hole}>
            <boxGeometry args={STRIP.slice(0, 3)} />
          </mesh>
        </group>
        <group ref={slideRef}>
          <group scale={SCALE}>
            <mesh
              geometry={fronts.above}
              material={materials.White}
              onClick={toggle}
              {...hoverRing()}
            />
            {TRAY.map(([w, h, d, x, y, z], i) => (
              <mesh
                key={i}
                material={tray.inside}
                position={[x, y, z]}
                {...BLOCK}
              >
                <boxGeometry args={[w, h, d]} />
              </mesh>
            ))}
            <mesh
              position={HANDLE_BOX.slice(3)}
              visible={false}
              onClick={toggle}
              {...hoverRing()}
            >
              <boxGeometry args={HANDLE_BOX.slice(0, 3)} />
            </mesh>
          </group>
          <Duck
            size={0.2}
            position={[0, -0.185 * SCALE[1], 0.15 * SCALE[2]]}
            rotation={[0, -Math.PI / 2 + 0.5, 0]}
            visible={hole}
            active={open}
            night={DUCK_NIGHT}
          />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(asset("/models/Drawer.gltf"));
