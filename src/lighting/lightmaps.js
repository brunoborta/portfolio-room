import gsap from "gsap";
import { Color } from "three";

// Models with baked lightmaps in public/lightmaps (`yarn bake`).
export const MODELS = [
  "Room",
  "Table",
  "Chair",
  "Clock",
  "Bike",
  "Drawer",
  "Purifier",
  "Trash",
  "Player",
  "Lamp",
];

// The bake divides light by this before storing it in 8 bits so lamp
// hotspots survive (tools/blender/common.py); multiply it back here.
export const LIGHTMAP_SCALE = 2;

// One uniform object shared by every lightmapped material: 0 shows the day
// bake, 1 the night bake.
export const nightMix = { value: 0 };

let running = null;

// Moves the whole room between its day and night bakes. Toward night the
// lamps stutter on, like the desk lights used to.
export function nightTimeline(toNight) {
  running?.kill();
  const timeline = gsap.timeline();
  if (toNight) {
    timeline
      .set(nightMix, { value: 0 })
      .to(nightMix, { value: 0.3, duration: 0.1 })
      .to(nightMix, { value: 0, duration: 0.1 })
      .to(nightMix, { value: 0.7, duration: 0.15 })
      .to(nightMix, { value: 0.2, duration: 0.08 })
      .to(nightMix, { value: 1, duration: 0.3, ease: "power2.out" });
  } else {
    timeline.to(nightMix, { value: 0, duration: 0.5, ease: "power2.inOut" });
  }
  running = timeline;
  return timeline;
}

// Turns a MeshBasicMaterial into one lit by the day and night bakes, mixed
// by `nightMix`. A glowing material also adds `glow` at night.
export function applyLightmap(material, dayMap, nightMap, glow = null) {
  material.lightMap = dayMap;
  // MeshBasicMaterial divides the light map by PI.
  material.lightMapIntensity = LIGHTMAP_SCALE * Math.PI;
  material.toneMapped = false;

  const glowColor = glow ? new Color(glow) : new Color(0, 0, 0);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = nightMix;
    shader.uniforms.nightLightMap = { value: nightMap };
    shader.uniforms.uGlow = { value: glowColor };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <lightmap_pars_fragment>",
        `#include <lightmap_pars_fragment>
uniform float uNight;
uniform sampler2D nightLightMap;
uniform vec3 uGlow;`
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
        "vec3 outgoingLight = reflectedLight.indirectDiffuse + uGlow * uNight;"
      );
  };
  material.customProgramCacheKey = () => "lightmap-day-night";
  return material;
}
