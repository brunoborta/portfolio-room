import { describe, expect, it } from "vitest";
import { MeshBasicMaterial, MeshStandardMaterial } from "three";
import { isSeeThrough, seeThrough } from "./seeThrough";

// The aquarium's glass, water and bubbles: translucent in the .blend, left
// out of the bake so light reaches what's inside.
const glass = () =>
  new MeshStandardMaterial({
    name: "Glass",
    color: "#DDEFFF",
    transparent: true,
    opacity: 0.14,
  });

describe("seeThrough", () => {
  it("tells the translucent materials from the solid ones", () => {
    expect(isSeeThrough(glass())).toBe(true);
    expect(isSeeThrough(new MeshStandardMaterial({ name: "Sand" }))).toBe(
      false
    );
  });

  it("keeps the glTF's color and how see-through it is", () => {
    const material = seeThrough(glass());
    expect(material).toBeInstanceOf(MeshBasicMaterial);
    expect(material.name).toBe("Glass");
    expect(material.color.getHexString()).toBe(glass().color.getHexString());
    expect(material.transparent).toBe(true);
    expect(material.opacity).toBeCloseTo(0.14);
  });

  // Nested panes (the glass around the water) must not hide each other.
  it("doesn't hide what's behind it from the depth test", () => {
    expect(seeThrough(glass()).depthWrite).toBe(false);
  });
});
