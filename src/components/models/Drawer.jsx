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

// The top drawer. Its front is cut out of the modelled fronts (one mesh for
// all four), below this height in the model's own units, and slides out
// this far, its baked light with it. Behind it, the tray holds the duck.
// Drawer.gltf places everything: DrawerPlace stands the furniture in the
// room; DrawerSlide holds what slides (the tray and the duck), and the
// furniture's own scale sits on `drawer` and DrawerSlideScaled, never above
// the duck, so the duck keeps its shape.
const TOP_FRONT_BELOW = -0.3;
const OUT = 0.85;
const TRAY = ["TrayBottom", "TraySideL", "TraySideR", "TrayBack"];
// The furniture stops the pointer: R3F only tests objects that listen, so
// without this the duck would answer through the wood. Only the duck's own
// visible part turns the cursor.
const stop = (event) => event.stopPropagation();
const BLOCK = { onPointerOver: stop, onPointerMove: stop, onClick: stop };

// A warm white LED strip along the top of the opening, under the wood: off
// by day, it lights the drawer at night (the colors below are what it lights).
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
  const isLight = useTheme((s) => s.lit);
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
        z: opening ? OUT * nodes.drawer.scale.z : 0,
        duration: opening ? 0.7 : 0.5,
        ease: opening ? "back.out(1.4)" : "power2.in",
        overwrite: true,
        onComplete: () => {
          if (!opening) setHole(false);
        },
      });
    },
    [open, nodes]
  );

  const place = nodes.DrawerPlace;
  const { positionX, positionY, positionZ } = useControls({
    Drawer: folder(
      {
        positionX: { value: place.position.x, min: -10, max: 100, step: 0.001 },
        positionY: { value: place.position.y, min: -10, max: 100, step: 0.001 },
        positionZ: { value: place.position.z, min: 0, max: 100, step: 0.001 },
      },
      { collapsed: true }
    ),
  });
  return (
    // A playful extra: its top drawer opens, with a rubber duck inside.
    <group {...props} dispose={null}>
      <group
        position={[positionX, positionY, positionZ]}
        rotation={place.rotation}
      >
        <group name="drawer" scale={nodes.drawer.scale}>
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
          <mesh
            geometry={nodes.DrawerHole.geometry}
            material={tray.hole}
            visible={hole}
          />
          <mesh
            geometry={nodes.DrawerLed.geometry}
            material={tray.led}
            visible={hole}
          />
        </group>
        <group ref={slideRef}>
          <group scale={nodes.DrawerSlideScaled.scale}>
            <mesh
              geometry={fronts.above}
              material={materials.White}
              onClick={toggle}
              {...hoverRing()}
            />
            {TRAY.map((part) => (
              <mesh
                key={part}
                geometry={nodes[part].geometry}
                material={tray.inside}
                {...BLOCK}
              />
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
            nodes={nodes}
            gltfMaterials={gltfMaterials}
            position={nodes.Duck.position}
            rotation={nodes.Duck.rotation}
            scale={nodes.Duck.scale}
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
