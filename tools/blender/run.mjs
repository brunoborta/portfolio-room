// Bake the room from its source, tools/blender/room-source.blend: copy it to
// out/bake.blend, join and unwrap it there, bake both lightmap sets (normal
// and christmas, day and night) and write the models to public/models with
// the new lightmap UV. Only --samples may be passed: a partial bake would leave the
// lightmaps it skips on the old UVs (bakeArgs.mjs).
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { partialBakeError } from "./bakeArgs.mjs";
import { sourceFileError } from "./sourceFile.mjs";

const partial = partialBakeError(process.argv.slice(2));
if (partial) {
  console.error(partial);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const blender =
  process.env.BLENDER_PATH ??
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe";

if (!existsSync(blender)) {
  console.error(`Blender not found at ${blender}. Set BLENDER_PATH.`);
  process.exit(1);
}

const source = join(here, "room-source.blend");
const sourceError = sourceFileError(source);
if (sourceError) {
  console.error(sourceError);
  process.exit(1);
}
const bakeBlend = join(here, "out", "bake.blend");
mkdirSync(join(here, "out"), { recursive: true });
copyFileSync(source, bakeBlend);
const steps = [
  [bakeBlend, "--python", join(here, "unwrap_lightmaps.py")],
  [
    bakeBlend,
    "--python",
    join(here, "bake_lightmaps.py"),
    "--",
    ...process.argv.slice(2),
  ],
  [bakeBlend, "--python", join(here, "export_uv2.py")],
];

for (const args of steps) {
  const { status } = spawnSync(
    blender,
    ["-b", "--python-exit-code", "1", ...args],
    {
      stdio: "inherit",
    }
  );
  if (status !== 0) process.exit(status ?? 1);
}
