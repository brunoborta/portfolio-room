import { MeshBasicMaterial } from "three";
import { shadeByNight } from "../../lighting/lightmaps";

// How much of its day color a pane keeps at night, with the room dark around
// it and the aquarium's own glow inside.
const NIGHT = 0.45;

// The translucent materials: the aquarium's glass, water and bubbles. The
// bake leaves them out, so light reaches the sand and the fish inside.
export const isSeeThrough = (gltfMaterial) => gltfMaterial.transparent;

// Drawn in the glTF's color and opacity, unlit, darker by night. They don't
// write depth, so the glass around the water doesn't hide it.
export function seeThrough(gltfMaterial) {
  return shadeByNight(
    new MeshBasicMaterial({
      name: gltfMaterial.name,
      color: gltfMaterial.color,
      transparent: true,
      opacity: gltfMaterial.opacity,
      depthWrite: false,
    }),
    NIGHT
  );
}
