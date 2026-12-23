import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { primitiveNames } from "./gltfNames";

// The components reach a glTF's parts and materials by name. The bake
// rebuilds the glTFs from tools/blender/room-source.blend, so these pin
// every name a component reads, and each part's material, to the files.
const COMPONENTS_DIR = dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = join(COMPONENTS_DIR, "../../../public/models");

const gltfOf = (model) =>
  JSON.parse(readFileSync(join(MODELS_DIR, `${model}.gltf`), "utf8"));

const components = readdirSync(COMPONENTS_DIR)
  .filter((file) => file.endsWith(".jsx"))
  .map((file) => {
    const source = readFileSync(join(COMPONENTS_DIR, file), "utf8");
    const model = source.match(/useGLTF\(\s*asset\("\/models\/(\w+)\.gltf"\)/);
    return model && { file, source, model: model[1] };
  })
  .filter(Boolean);

// `nodes.Name`, `nodes["Name"]`, `materials.Name`, `materials["Name"]`.
function namesRead(source, object) {
  const pattern = new RegExp(
    `\\b${object}(?:\\.([A-Za-z_]\\w*)|\\["([^"\\]]+)"\\])`,
    "g"
  );
  return [...source.matchAll(pattern)].map((m) => m[1] ?? m[2]);
}

// Each JSX element that draws a part's geometry with a glTF material.
function pairsDrawn(source) {
  const elements = source.match(/<mesh\b[^>]*?\/?>/gs) ?? [];
  return elements.flatMap((element) => {
    const node = element.match(
      /geometry=\{nodes(?:\.(\w+)|\["([^"]+)"\])\.geometry\}/
    );
    const material = element.match(
      /material=\{materials(?:\.(\w+)|\["([^"]+)"\])\}/
    );
    return node && material
      ? [[node[1] ?? node[2], material[1] ?? material[2]]]
      : [];
  });
}

describe("the models' glTF contract", () => {
  it("finds the components that load a glTF", () => {
    expect(components.map((c) => c.model)).toEqual(
      expect.arrayContaining(["Room", "Table", "Drawer", "Chair"])
    );
  });

  // The bake refuses a material without a chosen color; this catches a
  // glTF that reached the repo some other way.
  it("every material in every glTF has a chosen color", () => {
    const unchosen = readdirSync(MODELS_DIR)
      .filter((file) => file.endsWith(".gltf"))
      .flatMap((file) =>
        (gltfOf(file.replace(".gltf", "")).materials ?? [])
          .filter((m) => m.extras?.palette !== true)
          .map((m) => `${file}: ${m.name}`)
      );
    expect(unchosen).toEqual([]);
  });

  // Only the materials' extras are for the app; the bake's own marks (like
  // the scene's night emitters, with their prefixed names) stay behind.
  it("no glTF carries the bake's extras", () => {
    const leaked = readdirSync(MODELS_DIR)
      .filter((file) => file.endsWith(".gltf"))
      .flatMap((file) => {
        const gltf = gltfOf(file.replace(".gltf", ""));
        return ["scenes", "nodes", "meshes"]
          .flatMap((kind) => gltf[kind] ?? [])
          .concat(gltf)
          .filter((item) => item.extras)
          .map((item) => `${file}: ${item.name ?? "(file)"}`);
      });
    expect(leaked).toEqual([]);
  });

  // What moves is moved by the app (gsap, the clock's time), never by
  // animations in the file: one left in would only add bytes.
  it("no glTF carries animations", () => {
    const animated = readdirSync(MODELS_DIR)
      .filter((file) => file.endsWith(".gltf"))
      .filter((file) => gltfOf(file.replace(".gltf", "")).animations);
    expect(animated).toEqual([]);
  });

  // The duck and the tray slide with the drawer, which is scaled unevenly:
  // they hang from unscaled nodes, so the duck keeps its shape.
  it("Drawer.gltf holds the drawer hierarchy", () => {
    const gltf = gltfOf("Drawer");
    const node = (name) => gltf.nodes.find((n) => n.name === name);
    const children = (name) =>
      (node(name).children ?? []).map((i) => gltf.nodes[i].name).sort();
    expect(children("DrawerPlace")).toEqual(["DrawerSlide", "drawer"]);
    expect(children("drawer")).toEqual(["DrawerHole", "DrawerLed"]);
    expect(children("DrawerSlide")).toEqual(["DrawerSlideScaled", "Duck"]);
    expect(children("DrawerSlideScaled")).toEqual([
      "TrayBack",
      "TrayBottom",
      "TraySideL",
      "TraySideR",
    ]);
    expect(children("Duck")).toEqual([
      "DuckBeak",
      "DuckBody",
      "DuckEyeL",
      "DuckEyeR",
      "DuckHead",
      "DuckTail",
    ]);
    const [sx, sy, sz] = node("Duck").scale;
    expect(sy).toBeCloseTo(sx);
    expect(sz).toBeCloseTo(sx);
    for (const name of ["DrawerPlace", "DrawerSlide"]) {
      expect(node(name).scale ?? [1, 1, 1]).toEqual([1, 1, 1]);
    }
  });

  // Every model stands where room-source.blend puts it, so a component reads
  // its transforms from the glTF nodes instead of copying them as numbers.
  // Allowed: what the app itself turns (the clock's hands follow the time)
  // and the chair seat's swivel, which starts from a rest angle.
  const TYPED = /\b(position|rotation|scale)=\{\[?\s*-?[\d.]/g;
  const ALLOWED = {
    "Clock.jsx": [],
    "Chair.jsx": [],
  };
  for (const { file, source } of components) {
    it(`${file}: no transform is typed as numbers`, () => {
      const typed = [...source.matchAll(TYPED)].map((m) => m[0]);
      expect(typed).toEqual(ALLOWED[file] ?? []);
    });
  }

  for (const { file, source, model } of components) {
    const gltf = gltfOf(model);
    const parts = primitiveNames(gltf);
    const materialNames = (gltf.materials ?? []).map((m) => m.name);

    // A joined mesh gains a part for each material added in the .blend
    // (Mesh_7 next to Mesh_0..Mesh_6): a component that draws some of a
    // mesh's parts must draw them all.
    it(`${file}: draws every part of each joined mesh it draws`, () => {
      // Parts handed on with `nodes={nodes}` count as drawn where they go.
      const handedOn = [
        ...source.matchAll(/import (\w+) from "(\.\.?\/[^"]+)"/g),
      ]
        .filter(([, name]) => source.includes(`<${name} nodes={nodes}`))
        .map(([, , path]) =>
          readFileSync(join(COMPONENTS_DIR, `${path}.jsx`), "utf8")
        );
      const read = new Set(
        [source, ...handedOn].flatMap((code) => namesRead(code, "nodes"))
      );
      const joined = (name) => name.match(/^(.+)_\d+$/)?.[1];
      const meshes = new Set([...read].map((name) => joined(name) ?? name));
      const undrawn = [...parts.keys()].filter(
        (name) => meshes.has(joined(name)) && !read.has(name)
      );
      expect(undrawn).toEqual([]);
    });

    it(`${file}: every nodes.Name it reads exists in ${model}.gltf`, () => {
      const missing = namesRead(source, "nodes").filter((n) => !parts.has(n));
      expect(missing).toEqual([]);
    });

    it(`${file}: every material it reads exists in ${model}.gltf`, () => {
      const missing = namesRead(source, "materials").filter(
        (n) => !materialNames.includes(n)
      );
      expect(missing).toEqual([]);
    });

    it(`${file}: each part keeps its material`, () => {
      const wrong = pairsDrawn(source)
        .filter(([node, material]) => parts.get(node) !== material)
        .map(([node, material]) => `${node}: ${material} ≠ ${parts.get(node)}`);
      expect(wrong).toEqual([]);
    });
  }
});
