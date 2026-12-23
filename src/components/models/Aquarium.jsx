import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { asset } from "../../utils/asset";
import { isSeeThrough, seeThrough } from "./seeThrough";
import {
  current,
  isMoving,
  isSeaweed,
  movingMaterial,
  seaweedMaterial,
} from "./aquariumParts";
import {
  NO_JUMP,
  fishPose,
  leap,
  pickJumper,
  swimPaths,
  tailAngle,
} from "./aquariumSwim";
import { hoverRing } from "../../cursor/cursorTarget";
import { findEgg } from "../../eggs/eggStore";

const FISH = ["Fish01", "Fish02", "Fish03", "Fish04", "Fish05"];

// Visitors who ask for less motion see the aquarium still.
const still = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

// The aquarium in the year-round room, where the tree stands during the
// holidays (tools/blender/room-source.blend). Everything in it is placed by
// the file: its stand, the sand, pebbles, the little house (whose window
// glows at night), the seaweed and the fish. The glass, the water and the
// bubbles are see-through. The fish swim round the water, wagging their
// tails, and the seaweed sways in the current; both are left out of the
// bake, so they can move. Clicking the tank makes a fish near the surface
// leap out of the water in an arc and dive back.
export function Aquarium(props) {
  const { scene, materials: gltfMaterials } = useGLTF(
    asset("/models/Aquarium.gltf")
  );
  const materials = useLightmappedMaterials("Aquarium", gltfMaterials);
  const { aquarium, fish, paths, jumps, hit } = useMemo(() => {
    const panes = {};
    const flat = {};
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if (!child.isMesh) return;
      const gltfMaterial = gltfMaterials[child.material.name];
      // A part of a multi-material mesh is named after its node, the parent.
      const names = [child.name, child.parent?.name ?? ""];
      if (isSeeThrough(gltfMaterial)) {
        panes[gltfMaterial.name] ??= seeThrough(gltfMaterial);
        child.material = panes[gltfMaterial.name];
      } else if (names.some(isSeaweed)) {
        flat[`weed ${gltfMaterial.name}`] ??= seaweedMaterial(gltfMaterial);
        child.material = flat[`weed ${gltfMaterial.name}`];
      } else if (names.some(isMoving)) {
        flat[gltfMaterial.name] ??= movingMaterial(gltfMaterial);
        child.material = flat[gltfMaterial.name];
      } else {
        child.material = materials[gltfMaterial.name];
      }
    });
    const bodies = FISH.map((name) => copy.getObjectByName(name));
    const paths = swimPaths(bodies.map((body) => body.position.toArray()));
    const fish = bodies.map((body, i) => ({
      body,
      tail: copy.getObjectByName(`${FISH[i]}Tail`),
      path: paths[i],
    }));
    // Each fish's latest jump, on the swim's clock.
    const jumps = fish.map(() => NO_JUMP);
    // The box round the tank, glass and rims, where the aquarium is hovered
    // and clicked: solid, so the pointer doesn't drop between the fish, and
    // leaving out the stand beneath.
    copy.updateMatrixWorld(true);
    const tank = new Box3()
      .setFromObject(copy.getObjectByName("Glass"))
      .union(new Box3().setFromObject(copy.getObjectByName("Rims")));
    const hit = {
      size: tank.getSize(new Vector3()).toArray(),
      position: tank.getCenter(new Vector3()).toArray(),
    };
    return { aquarium: copy, fish, paths, jumps, hit };
  }, [scene, gltfMaterials, materials]);

  useFrame((_, delta) => {
    if (still()) return;
    current.time.value += delta;
    const t = current.time.value;
    fish.forEach(({ body, tail, path }, i) => {
      const { x, y, z, heading, pitch } = fishPose(path, t, jumps[i]);
      body.position.set(x, y, z);
      // Turned about y first, then tilted about its own z.
      body.rotation.set(0, heading, pitch, "YZX");
      tail.rotation.y = tailAngle(t, i * 1.7);
    });
  });

  // The fish swim in the aquarium's Root node, so the click is turned into
  // that node's space to pick the one that jumps.
  const jump = (event) => {
    event.stopPropagation();
    const water = fish[0].body.parent;
    const point = water.worldToLocal(event.point.clone());
    const t = current.time.value;
    const leaper = pickJumper(paths, t, point, jumps);
    if (leaper >= 0) jumps[leaper] = leap(paths[leaper], t, jumps[leaper]);
    findEgg("shake");
  };

  return (
    <group {...props} dispose={null}>
      <primitive object={aquarium} />
      <mesh
        position={hit.position}
        visible={false}
        onClick={jump}
        {...hoverRing()}
      >
        <boxGeometry args={hit.size} />
      </mesh>
    </group>
  );
}

// No preload: during the holidays the tree takes its place and the aquarium
// is never downloaded (src/lighting/season.js).
