import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "./lightmaps";
import { materialColor, materialGlow, materialLift } from "./roomMaterials";

const materialNames = (model) =>
  JSON.parse(readFileSync(`public/models/${model}.gltf`, "utf8")).materials.map(
    (m) => m.name
  );

describe("materialColor", () => {
  it.each(MODELS)("has a color for every material in %s", (model) => {
    for (const name of materialNames(model)) {
      expect(materialColor(name, true)).toMatch(/^#[0-9A-F]{6}$/i);
      expect(materialColor(name, false)).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("refuses a material it doesn't know, so nothing renders black", () => {
    expect(() => materialColor("Nope", true)).toThrow(/Nope/);
  });
});

describe("materialGlow", () => {
  it("makes the desk panels and the lamp shade glow", () => {
    expect(materialGlow("Light")).toBe("#FBFF4D");
    expect(materialGlow("Lamp Shade")).toBeTruthy();
  });

  it("leaves other materials without glow", () => {
    expect(materialGlow("Wall")).toBeNull();
  });
});

describe("Tree.gltf", () => {
  const meshesWithPhase = (model) =>
    JSON.parse(readFileSync(`public/models/${model}.gltf`, "utf8"))
      .meshes.filter((mesh) =>
        mesh.primitives.some((p) => "COLOR_0" in p.attributes)
      )
      .map((mesh) => mesh.name);

  // Without it every bulb gets phase 0 and they all pulse together.
  it("gives only the bulbs a per-bulb twinkle phase", () => {
    expect(meshesWithPhase("Tree")).toEqual(["TreeBulbs"]);
    for (const model of MODELS.filter((m) => m !== "Tree")) {
      expect(meshesWithPhase(model)).toEqual([]);
    }
  });
});

describe("materialLift", () => {
  // Baked daylight leaves the air purifier, under the desk's side, grey; it
  // should read as the white appliance it is.
  it("lifts the air purifier's white parts and nothing by default", () => {
    expect(materialLift("White.001")).toBeGreaterThan(0);
    expect(materialLift("Air Purifier.001")).toBeGreaterThan(0);
    expect(materialLift("Wall")).toBe(0);
  });
});
