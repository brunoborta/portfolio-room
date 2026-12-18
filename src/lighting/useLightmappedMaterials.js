import { useLayoutEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import { useTheme } from "../hooks/useTheme";
import { lightmappedMaterials } from "./lightmaps";
import { materialColor } from "./roomMaterials";
import { lightmapUrl } from "./season";

// Replaces a model's glTF materials with unlit ones lit by its baked day and
// night lightmaps. Returns an object keyed like useGLTF's `materials`.
export function useLightmappedMaterials(model, gltfMaterials) {
  const { isLight } = useTheme();
  const [day, night] = useTexture([
    lightmapUrl(model, "day"),
    lightmapUrl(model, "night"),
  ]);

  const materials = useMemo(() => {
    for (const map of [day, night]) {
      map.flipY = false;
      map.channel = 1; // TEXCOORD_1, the lightmap UV
      map.colorSpace = SRGBColorSpace;
      map.needsUpdate = true;
    }
    return lightmappedMaterials(gltfMaterials, day, night);
  }, [day, night, gltfMaterials]);

  useLayoutEffect(() => {
    for (const [name, material] of Object.entries(materials)) {
      material.color.set(materialColor(name, isLight));
    }
  }, [materials, isLight]);

  return materials;
}
