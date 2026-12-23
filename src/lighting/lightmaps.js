import gsap from "gsap";
import { Color, MeshBasicMaterial } from "three";

// Models with baked lightmaps in public/lightmaps (`yarn bake`).
export const MODELS = [
  "Room",
  "Table",
  "Chair",
  "Clock",
  "Drawer",
  "Purifier",
  "Trash",
  "Player",
  "Lamp",
  "Tree",
  "Aquarium",
  "Sconce",
];

// The bake divides light by this before storing it in 8 bits so lamp
// hotspots survive (tools/blender/common.py); multiply it back here.
export const LIGHTMAP_SCALE = 2;

// One uniform object shared by every lightmapped material: 0 shows the day
// bake, 1 the night bake.
export const nightMix = { value: 0 };

// The room's light, shared like `nightMix`: 1 as baked, lower to dim it.
// What glows (screens, bulbs, the lamp) is left as it is.
export const dimmer = { value: 1 };

let running = null;
let dimming = null;

// How long the new sky takes to come in on a theme switch, in seconds
// (src/components/UI/SkyBackdrop). The room lights up in its second half.
export const SKY_REVEAL = 1;

// Moves the whole room between its day and night bakes. All the night
// lights share one bake, so they come on together: a stutter here would
// make the moon flicker too.
export function nightTimeline(toNight) {
  running?.kill();
  const timeline = gsap.timeline();
  timeline.to(
    nightMix,
    {
      value: toNight ? 1 : 0,
      duration: SKY_REVEAL / 2,
      ease: "power2.inOut",
    },
    SKY_REVEAL / 2
  );
  running = timeline;
  return timeline;
}

// Dims the room's light to `level`, or brings it back with 1.
export function dimTimeline(level, duration = 1.5) {
  dimming?.kill();
  dimming = gsap.to(dimmer, { value: level, duration, ease: "power2.inOut" });
  return dimming;
}

// Dims a material made here, not baked (the duck, the drawer's inside), with
// the room's light.
export function applyDimmer(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDim = dimmer;
    shader.fragmentShader =
      `uniform float uDim;\n${shader.fragmentShader}`.replace(
        "#include <opaque_fragment>",
        "outgoingLight *= uDim;\n#include <opaque_fragment>"
      );
  };
  material.customProgramCacheKey = () => "dimmed";
  return material;
}

// Turns a MeshBasicMaterial into one lit by the day and night bakes, mixed
// by `nightMix`. A glowing material also adds `glow` at night.
export function applyLightmap(
  material,
  dayMap,
  nightMap,
  glow = null,
  lift = 0
) {
  material.lightMap = dayMap;
  // MeshBasicMaterial divides the light map by PI.
  material.lightMapIntensity = LIGHTMAP_SCALE * Math.PI;
  material.toneMapped = false;

  const glowColor = glow ? new Color(glow) : new Color(0, 0, 0);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = nightMix;
    shader.uniforms.uDim = dimmer;
    shader.uniforms.nightLightMap = { value: nightMap };
    shader.uniforms.uGlow = { value: glowColor };
    shader.uniforms.uLift = { value: lift };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <lightmap_pars_fragment>",
        `#include <lightmap_pars_fragment>
uniform float uNight;
uniform float uDim;
uniform sampler2D nightLightMap;
uniform vec3 uGlow;
uniform float uLift;`
      )
      .replace(
        "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
        `vec4 lightMapTexel = mix(
  texture2D( lightMap, vLightMapUv ),
  texture2D( nightLightMap, vLightMapUv ),
  uNight
);`
      )
      .replace(
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
        "vec3 outgoingLight = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb, uLift * (1.0 - uNight)) * uDim + uGlow * uNight;"
      );
  };
  material.customProgramCacheKey = () => "lightmap-day-night";
  return material;
}

// Seconds, advanced by the tree each frame; shared by every twinkling bulb.
export const twinkleTime = { value: 0 };

// Makes a glowing lightmapped material pulse at night, each bulb out of step:
// the mesh's vertex color red channel holds a per-bulb phase (TwinklePhase in
// the bake). Only the glow pulses; the baked light stays still.
export function applyTwinkle(material) {
  if (material.userData.twinkle) return material;
  material.userData.twinkle = true;
  const lightmapped = material.onBeforeCompile;
  material.vertexColors = true;
  material.onBeforeCompile = (shader, renderer) => {
    lightmapped(shader, renderer);
    shader.uniforms.uTime = twinkleTime;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "uniform vec3 uGlow;",
        `uniform vec3 uGlow;
uniform float uTime;`
      )
      // The vertex color is a phase, not a tint.
      .replace("#include <color_fragment>", "")
      .replace(
        "uGlow * uNight;",
        "uGlow * uNight * (0.7 + 0.3 * sin(uTime * 2.0 + vColor.r * 6.2832));"
      );
  };
  material.customProgramCacheKey = () => "lightmap-day-night-twinkle";
  return material;
}

// Unlit, but dimmed to `nightLevel` at night with the rest of the room: for
// parts that move, like the clock hands, whose light can't be baked.
export function shadeByNight(material, nightLevel) {
  material.toneMapped = false;
  const level = nightLevel.toFixed(2);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = nightMix;
    shader.uniforms.uDim = dimmer;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "uniform vec3 diffuse;",
        `uniform vec3 diffuse;
uniform float uNight;
uniform float uDim;`
      )
      .replace(
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
        `vec3 outgoingLight = reflectedLight.indirectDiffuse * mix(1.0, ${level}, uNight) * uDim;`
      );
  };
  material.customProgramCacheKey = () => `shade-by-night-${level}`;
  return material;
}

// One lightmapped material per glTF material, keyed by name like useGLTF's
// `materials`. Each keeps its glTF side: thin parts such as the gramophone
// horn are single faces seen from behind. Its color, and its glow and lift
// (the material's glTF extras), come from tools/blender/room-source.blend.
export function lightmappedMaterials(gltfMaterials, dayMap, nightMap) {
  return Object.fromEntries(
    Object.entries(gltfMaterials).map(([name, gltfMaterial]) => [
      name,
      applyLightmap(
        new MeshBasicMaterial({
          name,
          side: gltfMaterial.side,
          color: gltfMaterial.color,
        }),
        dayMap,
        nightMap,
        gltfMaterial.userData.glow ?? null,
        gltfMaterial.userData.lift ?? 0
      ),
    ])
  );
}
