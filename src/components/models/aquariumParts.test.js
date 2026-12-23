import { describe, expect, it } from "vitest";
import { MeshStandardMaterial } from "three";
import { ShaderChunk } from "three";
import {
  current,
  isMoving,
  isSeaweed,
  movingMaterial,
  seaweedMaterial,
} from "./aquariumParts";

const compile = (material) => {
  const shader = {
    uniforms: {},
    vertexShader: ShaderChunk.meshbasic_vert ?? "#include <begin_vertex>",
    fragmentShader:
      "uniform vec3 diffuse;\nvec3 outgoingLight = reflectedLight.indirectDiffuse;",
  };
  material.onBeforeCompile(shader);
  return shader;
};

const gltf = (name) => new MeshStandardMaterial({ name, color: "#62B87A" });

// The fish and the seaweed move, so the bake leaves them out (no_bake in
// tools/blender/room-source.blend) and they get flat colors instead.
describe("isMoving", () => {
  it("picks the fish, their tails and the seaweed", () => {
    for (const name of ["Fish01", "Fish01_1", "Fish05Tail", "Seaweed08"]) {
      expect(isMoving(name)).toBe(true);
    }
  });

  it("leaves the still parts to the lightmap", () => {
    for (const name of ["Sand", "Rock01", "HouseRoof", "StarfishCoral"]) {
      expect(isMoving(name)).toBe(false);
    }
  });

  it("tells the seaweed from the fish", () => {
    expect(isSeaweed("Seaweed03")).toBe(true);
    expect(isSeaweed("Fish03")).toBe(false);
  });
});

describe("seaweedMaterial", () => {
  // It sways in the current and still darkens at night like the fish.
  it("bends in the current and keeps the night shading", () => {
    const shader = compile(seaweedMaterial(gltf("Seaweed Light")));
    expect(shader.uniforms.uCurrentTime).toBe(current.time);
    expect(shader.uniforms.uNight).toBeDefined();
    expect(shader.vertexShader).toContain("uCurrentTime");
    expect(shader.vertexShader).not.toContain("#include <begin_vertex>");
  });

  it("compiles apart from the fish's flat material", () => {
    const fish = movingMaterial(gltf("Fish01 Body"));
    const weed = seaweedMaterial(gltf("Seaweed Light"));
    expect(weed.customProgramCacheKey()).not.toBe(fish.customProgramCacheKey());
  });
});
