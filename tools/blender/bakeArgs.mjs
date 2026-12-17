const PARTIAL = ["--sets", "--only", "--themes"];

// `yarn bake` rebuilds the scene and re-exports every model with fresh
// lightmap UVs, so every lightmap must be baked in the same run. A partial
// bake has to reuse the existing scene and skip the export instead.
export function partialBakeError(args) {
  const flag = args.find((arg) => PARTIAL.includes(arg));
  if (!flag) return null;
  return [
    `yarn bake always rebuilds the UVs, so ${flag} would leave the other`,
    "lightmaps misaligned. To re-bake part of the current scene, run:",
    `  blender -b tools/blender/out/bake.blend --python tools/blender/bake_lightmaps.py -- ${args.join(" ")}`,
  ].join("\n");
}
