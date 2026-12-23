import { PropertyBinding } from "three";

const sanitize = (name) => PropertyBinding.sanitizeNodeName(name);

// The names drei's useGLTF gives a glTF's parts, each with its material's
// name (null for a group). A node whose mesh has one primitive keeps the
// node's name. A node whose mesh has several becomes a group with the
// node's name, holding one part per primitive: the mesh's name, then
// _1, _2… ("Cube.002" gives Cube002, Cube002_1…).
export function primitiveNames(gltf) {
  const materials = (gltf.materials ?? []).map((m) => m.name);
  const material = (primitive) =>
    primitive.material === undefined ? null : materials[primitive.material];
  const names = new Map();
  for (const node of gltf.nodes) {
    const mesh = node.mesh === undefined ? null : gltf.meshes[node.mesh];
    if (!mesh) {
      names.set(sanitize(node.name), null);
    } else if (mesh.primitives.length === 1) {
      names.set(sanitize(node.name), material(mesh.primitives[0]));
    } else {
      names.set(sanitize(node.name), null);
      mesh.primitives.forEach((primitive, i) => {
        const name = sanitize(mesh.name) + (i ? `_${i}` : "");
        names.set(name, material(primitive));
      });
    }
  }
  return names;
}
