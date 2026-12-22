import { afterEach, describe, expect, it } from "vitest";
import { MeshBasicMaterial } from "three";
import { SHAKE, applySway, shake, sway, tick } from "./sway";

const compile = (material) => {
  const shader = {
    uniforms: {},
    vertexShader: "void main() {\n#include <project_vertex>\n}",
    fragmentShader: "",
  };
  material.onBeforeCompile(shader);
  return shader;
};

afterEach(() => {
  sway.time.value = -1;
});

describe("applySway", () => {
  it("bends the vertices, after what the material did, once", () => {
    const material = new MeshBasicMaterial();
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = "lit";
    };
    material.customProgramCacheKey = () => "lightmap";
    applySway(material);
    applySway(material);
    const shader = compile(material);
    expect(shader.fragmentShader).toBe("lit");
    expect(shader.uniforms.uSwayTime).toBe(sway.time);
    expect(shader.uniforms.uSwayLag).toBe(sway.lag);
    expect(shader.vertexShader).not.toContain("#include <project_vertex>");
    expect(material.customProgramCacheKey()).toBe("lightmap-sway");
  });
});

describe("shake", () => {
  it("starts with the tuned settings, unless given others", () => {
    shake();
    expect(sway.time.value).toBe(0);
    for (const [name, value] of Object.entries(SHAKE)) {
      expect(sway[name].value).toBe(value);
    }
    shake({ ...SHAKE, angle: 1 });
    expect(sway.angle.value).toBe(1);
  });

  it("counts while it shakes, and stops once it has died down", () => {
    shake();
    tick(0.5);
    expect(sway.time.value).toBe(0.5);
    tick(10);
    expect(sway.time.value).toBe(-1);
    tick(1);
    expect(sway.time.value).toBe(-1);
  });
});
