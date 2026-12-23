import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import { lightmappedMaterials } from "./lightmaps";
import { lightmapUrl } from "./season";

// Replaces a model's glTF materials with unlit ones lit by its baked day and
// night lightmaps, in the glTF's colors. Returns an object keyed like
// useGLTF's `materials`.
export function useLightmappedMaterials(model, gltfMaterials) {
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

  return materials;
}
