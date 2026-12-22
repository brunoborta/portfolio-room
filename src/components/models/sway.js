import { Vector3 } from "three";

// How the tree shakes, tuned by eye in #debug: each tier swings a little
// after the one below, like jelly. `pivot` is where the bend starts (a
// fraction of the height), `curve` how it grows above it, `lag` the seconds
// the top runs behind the pivot, `angle` the bend at the top, in radians,
// `frequency` its swings a second and `damping` how soon they die down.
export const SHAKE = {
  pivot: 0.1,
  curve: 1.4,
  lag: 0.15,
  angle: 0.5,
  frequency: 2,
  damping: 2.5,
};

// Shared by all the tree's materials. `time` counts the seconds since the
// last shake, and is below 0 while the tree stands still; `base` and
// `height` are the tree's, `direction` the screen's
// sideways, all in world space.
export const sway = {
  time: { value: -1 },
  base: { value: 0 },
  height: { value: 1 },
  direction: { value: new Vector3(1, 0, 0) },
  pivot: { value: 0 },
  curve: { value: 1 },
  lag: { value: 0 },
  angle: { value: 0 },
  frequency: { value: 1 },
  damping: { value: 1 },
};

const UNIFORMS = {
  uSwayTime: "time",
  uSwayBase: "base",
  uSwayHeight: "height",
  uSwayDirection: "direction",
  uSwayPivot: "pivot",
  uSwayCurve: "curve",
  uSwayLag: "lag",
  uSwayAngle: "angle",
  uSwayFrequency: "frequency",
  uSwayDamping: "damping",
};

// Makes `material` bend with `sway`: above the pivot, each height swings
// like a damped spring, `lag` later the higher it is, by an angle that
// grows with it, turning about the pivot (so the top also comes down a
// little as it bends). Keeps what the material already does (its
// lightmap, its twinkle).
export function applySway(material) {
  if (material.userData.sway) return material;
  material.userData.sway = true;
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before?.(shader, renderer);
    for (const [uniform, name] of Object.entries(UNIFORMS)) {
      shader.uniforms[uniform] = sway[name];
    }
    shader.vertexShader = `uniform float uSwayTime;
uniform float uSwayBase;
uniform float uSwayHeight;
uniform vec3 uSwayDirection;
uniform float uSwayPivot;
uniform float uSwayCurve;
uniform float uSwayLag;
uniform float uSwayAngle;
uniform float uSwayFrequency;
uniform float uSwayDamping;
${shader.vertexShader}`.replace(
      "#include <project_vertex>",
      `vec4 swayed = modelMatrix * vec4( transformed, 1.0 );
float swayPivot = uSwayBase + uSwayHeight * uSwayPivot;
float swayRise = max( swayed.y - swayPivot, 0.0 );
float swayUp = min( swayRise / ( uSwayHeight * ( 1.0 - uSwayPivot ) ), 1.0 );
float swayT = uSwayTime - uSwayLag * swayUp;
float swaySpring = swayT > 0.0
  ? exp( -uSwayDamping * swayT ) * sin( 6.2832 * uSwayFrequency * swayT )
  : 0.0;
float swayAngle = uSwayAngle * swaySpring * pow( swayUp, uSwayCurve );
swayed.xyz += uSwayDirection * swayRise * sin( swayAngle );
swayed.y -= swayRise * ( 1.0 - cos( swayAngle ) );
vec4 mvPosition = viewMatrix * swayed;
gl_Position = projectionMatrix * mvPosition;`
    );
  };
  material.customProgramCacheKey = () => `${key()}-sway`;
  return material;
}

// Starts a shake with those settings: SHAKE, or as tuned in #debug.
export function shake(settings = SHAKE) {
  for (const [name, value] of Object.entries(settings)) {
    sway[name].value = value;
  }
  sway.time.value = 0;
}

// Moves the shake on by `delta` seconds; once it has died down (under a
// hundredth of its bend) it stops counting.
export function tick(delta) {
  if (sway.time.value < 0) return;
  sway.time.value += delta;
  const settled = Math.log(100) / sway.damping.value + sway.lag.value;
  if (sway.time.value > settled) sway.time.value = -1;
}
