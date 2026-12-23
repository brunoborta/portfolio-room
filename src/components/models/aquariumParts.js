import { MeshBasicMaterial } from "three";
import { shadeByNight } from "../../lighting/lightmaps";

// The fish (with their tails) and the seaweed move, so the bake leaves them
// out, like the gramophone's crank (no_bake in tools/blender/room-source.blend).
export const isMoving = (name) => /^(Fish|Seaweed)/.test(name);
export const isSeaweed = (name) => name.startsWith("Seaweed");

// Their flat color from the glTF, dimmed at night with the room.
export const movingMaterial = (gltfMaterial) =>
  shadeByNight(new MeshBasicMaterial({ color: gltfMaterial.color }), 0.45);

// Seconds the water has flowed; the aquarium moves it on each frame.
export const current = { time: { value: 0 } };

// The seaweed sways in the current: each blade bends from its foot, more
// the higher up, out of step with the others (by where it stands), mostly
// along the aquarium's length and a little across it.
export function seaweedMaterial(gltfMaterial) {
  const material = movingMaterial(gltfMaterial);
  const night = material.onBeforeCompile;
  const key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    night(shader, renderer);
    shader.uniforms.uCurrentTime = current.time;
    shader.vertexShader = `uniform float uCurrentTime;
${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      `vec3 transformed = vec3( position );
float currentStep = modelMatrix[3].x * 9.0 + modelMatrix[3].z * 5.0;
float currentBend = position.y * position.y;
transformed.x += 0.35 * currentBend * sin( uCurrentTime * 1.3 + currentStep + position.y * 3.0 );
transformed.z += 0.12 * currentBend * sin( uCurrentTime * 0.9 + currentStep * 1.7 );`
    );
  };
  material.customProgramCacheKey = () => `${key()}-current`;
  return material;
}
