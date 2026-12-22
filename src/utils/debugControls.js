// leva's panel, for #debug only. Its controls are written once, here or
// there in the room, with their defaults; a visitor gets those defaults and
// never downloads leva. With #debug, loadControls() brings leva in before
// the page renders, and these become leva's own.
//
// Read once, when the page loads: adding #debug later takes a reload.
export const isDebug =
  typeof window !== "undefined" && window.location.hash === "#debug";

let leva = null;

export async function loadControls() {
  if (isDebug) leva = await import("leva");
}

const FOLDER = Symbol("folder");
const BUTTON = Symbol("button");

export function folder(schema, settings) {
  return leva ? leva.folder(schema, settings) : { [FOLDER]: schema };
}

export function button(onClick) {
  return leva ? leva.button(onClick) : { [BUTTON]: true };
}

// The values useControls gives, as leva gives them: a folder's controls
// come out at the top level, and buttons give nothing.
export function defaults(schema) {
  const values = {};
  for (const [key, control] of Object.entries(schema)) {
    if (control[FOLDER]) Object.assign(values, defaults(control[FOLDER]));
    else if (!control[BUTTON]) values[key] = control.value;
  }
  return values;
}

export function useControls(schema) {
  // Fixed for the whole visit, so each render calls the same hooks.
  const use = leva ? leva.useControls : defaults;
  return use(schema);
}
