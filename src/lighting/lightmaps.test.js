import { afterEach, describe, expect, it } from "vitest";
import gsap from "gsap";
import { Color, MeshBasicMaterial, Texture } from "three";
import {
  LIGHTMAP_SCALE,
  applyLightmap,
  nightMix,
  nightTimeline,
} from "./lightmaps";

afterEach(() => {
  nightTimeline(false).progress(1);
});

describe("nightTimeline", () => {
  it("ends fully at night", () => {
    nightTimeline(true).progress(1);
    expect(nightMix.value).toBe(1);
  });

  it("ends fully at day", () => {
    nightTimeline(true).progress(1);
    nightTimeline(false).progress(1);
    expect(nightMix.value).toBe(0);
  });

  it("lets a quick second switch win over a flicker still running", () => {
    const toNight = nightTimeline(true);
    toNight.progress(0.3);
    const toDay = nightTimeline(false);
    // A killed timeline leaves GSAP's clock, so it can't move the mix again.
    expect(gsap.globalTimeline.getChildren()).not.toContain(toNight);
    toDay.progress(1);
    expect(nightMix.value).toBe(0);
  });
});

describe("applyLightmap", () => {
  const day = new Texture();
  const night = new Texture();

  const patched = (glow) => {
    const material = new MeshBasicMaterial();
    applyLightmap(material, day, night, glow);
    const shader = {
      uniforms: {},
      fragmentShader: [
        "#include <lightmap_pars_fragment>",
        "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
      ].join("\n"),
    };
    material.onBeforeCompile(shader);
    return { material, shader };
  };

  it("uses the day map, scaled back up, as the material's light map", () => {
    const { material } = patched();
    expect(material.lightMap).toBe(day);
    expect(material.lightMapIntensity).toBeCloseTo(LIGHTMAP_SCALE * Math.PI);
  });

  it("mixes the night map in by the shared night uniform", () => {
    const { shader } = patched();
    expect(shader.uniforms.uNight).toBe(nightMix);
    expect(shader.uniforms.nightLightMap.value).toBe(night);
    expect(shader.fragmentShader).toContain("nightLightMap");
    expect(shader.fragmentShader).toContain("uNight");
  });

  it("adds the glow color only for glowing materials", () => {
    expect(patched().shader.uniforms.uGlow.value).toEqual(new Color(0, 0, 0));
    expect(patched("#FFFFFF").shader.uniforms.uGlow.value).toEqual(
      new Color(1, 1, 1)
    );
  });
});
