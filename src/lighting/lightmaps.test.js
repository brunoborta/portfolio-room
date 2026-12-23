import { afterEach, describe, expect, it } from "vitest";
import gsap from "gsap";
import {
  Color,
  DoubleSide,
  FrontSide,
  MeshBasicMaterial,
  MeshMatcapMaterial,
  MeshStandardMaterial,
  Texture,
} from "three";
import {
  LIGHTMAP_SCALE,
  applyDimmer,
  applyLightmap,
  dimTimeline,
  dimmer,
  applyTwinkle,
  lightmappedMaterials,
  nightMix,
  nightTimeline,
  SKY_REVEAL,
  shadeByNight,
  twinkleTime,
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

  // The sky comes in first; the room lights up from halfway through it and
  // is done when the sky is.
  it("lights the room in the second half of the sky's reveal", () => {
    const toNight = nightTimeline(true);
    toNight.time(SKY_REVEAL / 2);
    expect(nightMix.value).toBe(0);
    toNight.time((SKY_REVEAL * 3) / 4);
    expect(nightMix.value).toBeGreaterThan(0);
    expect(nightMix.value).toBeLessThan(1);
    expect(toNight.duration()).toBeCloseTo(SKY_REVEAL);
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

  const patched = (glow, lift) => {
    const material = new MeshBasicMaterial();
    applyLightmap(material, day, night, glow, lift);
    const shader = {
      uniforms: {},
      fragmentShader: [
        "#include <lightmap_pars_fragment>",
        "#include <color_fragment>",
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

  it("lifts the day light toward the material's own color, not at night", () => {
    const { shader } = patched(null, 0.5);
    expect(shader.uniforms.uLift.value).toBe(0.5);
    expect(shader.fragmentShader).toContain(
      "mix(reflectedLight.indirectDiffuse, diffuseColor.rgb, uLift * (1.0 - uNight))"
    );
    expect(patched().shader.uniforms.uLift.value).toBe(0);
  });

  it("adds the glow color only for glowing materials", () => {
    expect(patched().shader.uniforms.uGlow.value).toEqual(new Color(0, 0, 0));
    expect(patched("#FFFFFF").shader.uniforms.uGlow.value).toEqual(
      new Color(1, 1, 1)
    );
  });
});

describe("applyTwinkle", () => {
  const day = new Texture();
  const night = new Texture();

  const twinkling = () => {
    const material = applyTwinkle(
      applyLightmap(new MeshBasicMaterial(), day, night, "#FFD9A0")
    );
    const shader = {
      uniforms: {},
      fragmentShader: [
        "#include <lightmap_pars_fragment>",
        "#include <color_fragment>",
        "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
      ].join("\n"),
    };
    material.onBeforeCompile(shader);
    return { material, shader };
  };

  it("keeps the day and night light of the material", () => {
    const { shader } = twinkling();
    expect(shader.uniforms.uNight).toBe(nightMix);
    expect(shader.uniforms.nightLightMap.value).toBe(night);
  });

  it("pulses the glow by the shared clock and each bulb's phase", () => {
    const { material, shader } = twinkling();
    expect(shader.uniforms.uTime).toBe(twinkleTime);
    expect(shader.fragmentShader).toContain("sin(uTime");
    expect(shader.fragmentShader).toContain("vColor.r");
    expect(material.vertexColors).toBe(true);
  });

  it("does not tint the bulbs with their phase", () => {
    const { shader } = twinkling();
    expect(shader.fragmentShader).not.toContain("#include <color_fragment>");
  });

  it("patches a material only once when applied twice", () => {
    // React StrictMode runs the tree's useMemo twice in development.
    const material = applyTwinkle(
      applyTwinkle(applyLightmap(new MeshBasicMaterial(), day, night, "#FFF"))
    );
    const shader = {
      uniforms: {},
      fragmentShader: [
        "#include <lightmap_pars_fragment>",
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
      ].join("\n"),
    };
    material.onBeforeCompile(shader);
    expect(shader.fragmentShader.match(/uniform float uTime;/g)).toHaveLength(
      1
    );
  });

  it("compiles as its own program", () => {
    const { material } = twinkling();
    expect(material.customProgramCacheKey()).not.toBe("lightmap-day-night");
  });
});

describe("shadeByNight", () => {
  const shaded = () => {
    const material = shadeByNight(new MeshBasicMaterial(), 0.3);
    const shader = {
      uniforms: {},
      fragmentShader: [
        "uniform vec3 diffuse;",
        "vec3 outgoingLight = reflectedLight.indirectDiffuse;",
      ].join("\n"),
    };
    material.onBeforeCompile(shader);
    return { material, shader };
  };

  // For parts that move, like the clock hands, whose light can't be baked.
  it("dims toward the night level with the shared night uniform", () => {
    const { shader } = shaded();
    expect(shader.uniforms.uNight).toBe(nightMix);
    expect(shader.fragmentShader).toContain("mix(1.0, 0.30, uNight)");
  });

  it("uses no light map and its own program", () => {
    const { material } = shaded();
    expect(material.lightMap).toBeNull();
    expect(material.toneMapped).toBe(false);
    expect(material.customProgramCacheKey()).toBe("shade-by-night-0.30");
  });
});

describe("lightmappedMaterials", () => {
  const day = new Texture();
  const night = new Texture();
  const gltf = {
    Gold: new MeshStandardMaterial({ name: "Gold", side: DoubleSide }),
    Wall: new MeshStandardMaterial({ name: "Wall", side: FrontSide }),
  };

  it("replaces each glTF material with a lightmapped one of the same name", () => {
    const materials = lightmappedMaterials(gltf, day, night);
    expect(Object.keys(materials)).toEqual(["Gold", "Wall"]);
    expect(materials.Gold).toBeInstanceOf(MeshBasicMaterial);
    expect(materials.Gold.name).toBe("Gold");
    expect(materials.Gold.lightMap).toBe(day);
  });

  // Thin parts, like the gramophone horn, are single faces seen from both
  // sides: dropping DoubleSide made half of them vanish.
  it("keeps the glTF material's side", () => {
    const materials = lightmappedMaterials(gltf, day, night);
    expect(materials.Gold.side).toBe(DoubleSide);
    expect(materials.Wall.side).toBe(FrontSide);
  });

  const shaderFor = (material) => {
    const shader = { uniforms: {}, fragmentShader: "" };
    material.onBeforeCompile(shader);
    return shader;
  };

  // The room's colors live in tools/blender/room-source.blend; the glTF
  // carries each as its material's base color.
  it("takes each material's color from the glTF", () => {
    const chair = new MeshStandardMaterial({
      name: "Material",
      color: "#4A5CC8",
    });
    const materials = lightmappedMaterials({ Material: chair }, day, night);
    expect(materials.Material.color.getHexString()).toBe("4a5cc8");
  });

  // Glow and lift come as the glTF material's extras (three's userData).
  it("takes glow and lift from the glTF material's extras", () => {
    const purifier = new MeshStandardMaterial({ name: "White.001" });
    purifier.userData = { palette: true, lift: 0.35 };
    const light = new MeshStandardMaterial({ name: "Light" });
    light.userData = { palette: true, glow: "#123456" };
    const materials = lightmappedMaterials(
      { ...gltf, "White.001": purifier, Light: light },
      day,
      night
    );
    expect(shaderFor(materials["White.001"]).uniforms.uLift.value).toBe(0.35);
    expect(shaderFor(materials.Light).uniforms.uGlow.value.getHexString()).toBe(
      new Color("#123456").getHexString()
    );
    expect(shaderFor(materials.Wall).uniforms.uLift.value).toBe(0);
    expect(shaderFor(materials.Wall).uniforms.uGlow.value.getHexString()).toBe(
      "000000"
    );
  });
});

describe("dimming", () => {
  afterEach(() => {
    dimTimeline(1).progress(1);
  });

  it("dims the room's light and brings it back", () => {
    dimTimeline(0.15).progress(1);
    expect(dimmer.value).toBe(0.15);
    dimTimeline(1).progress(1);
    expect(dimmer.value).toBe(1);
  });

  it("dims a material made here with the room", () => {
    const material = applyDimmer(new MeshMatcapMaterial());
    const shader = {
      uniforms: {},
      fragmentShader: [
        "uniform vec3 diffuse;",
        "vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;",
        "#include <opaque_fragment>",
      ].join("\n"),
    };
    material.onBeforeCompile(shader);
    expect(shader.uniforms.uDim).toBe(dimmer);
    expect(shader.fragmentShader).toContain("uniform float uDim;");
    expect(shader.fragmentShader).toContain(
      "outgoingLight *= uDim;\n#include <opaque_fragment>"
    );
  });
});
