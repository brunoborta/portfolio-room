// Rebuild the bake scene from public/models, bake the day and night
// lightmaps into public/lightmaps and write the models back with the
// lightmap UV. Extra arguments go to the bake (e.g. --samples 256).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const blender =
  process.env.BLENDER_PATH ??
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe";

if (!existsSync(blender)) {
  console.error(`Blender not found at ${blender}. Set BLENDER_PATH.`);
  process.exit(1);
}

const bakeBlend = join(here, "out", "bake.blend");
const steps = [
  ["--factory-startup", "--python", join(here, "build_bake_scene.py")],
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
