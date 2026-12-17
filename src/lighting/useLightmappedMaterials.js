import { useLayoutEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import {
  DoubleSide,
  FrontSide,
  MeshBasicMaterial,
  SRGBColorSpace,
} from "three";
import { useTheme } from "../hooks/useTheme";
import { applyLightmap } from "./lightmaps";
import { materialColor, materialGlow } from "./roomMaterials";
import { lightmapUrl } from "./season";

// Replaces a model's glTF materials with unlit ones lit by its baked day and
// night lightmaps. Returns an object keyed like useGLTF's `materials`, plus
// any `extraNames` (materials the component adds itself, like the clock's
// hands).
export function useLightmappedMaterials(model, gltfMaterials, extraNames = []) {
  const { isLight } = useTheme();
  const [day, night] = useTexture([
    lightmapUrl(model, "day"),
    lightmapUrl(model, "night"),
  ]);

  const names = [...Object.keys(gltfMaterials), ...extraNames].join("|");
  const materials = useMemo(() => {
    for (const map of [day, night]) {
      map.flipY = false;
      map.channel = 1; // TEXCOORD_1, the lightmap UV
      map.colorSpace = SRGBColorSpace;
      map.needsUpdate = true;
    }
    return Object.fromEntries(
      names.split("|").map((name) => {
        const glow = materialGlow(name);
        // Glowing panels are thin and seen from behind too.
        const material = new MeshBasicMaterial({
          name,
          side: glow ? DoubleSide : FrontSide,
        });
        return [name, applyLightmap(material, day, night, glow)];
      })
    );
  }, [day, night, names]);

  useLayoutEffect(() => {
    for (const [name, material] of Object.entries(materials)) {
      material.color.set(materialColor(name, isLight));
    }
  }, [materials, isLight]);

  return materials;
}
