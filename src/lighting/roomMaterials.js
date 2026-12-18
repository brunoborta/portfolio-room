// The room's palette: one color per glTF material name. The light comes
// from the baked lightmaps, so changing a color here needs no rebake.
// A value may be { light, dark } to differ per theme.
export const MATERIAL_COLORS = {
  // Room
  Floor: "#D3B4E6",
  Wall: "#8C7FA2",
  "Foam Black": "#141414",
  "Foam Yellow": "#E7D626",
  Curtains: "#2D3671",
  basic: "#E7E7E7",
  Carpet: "#E7CBB5",

  // Table and desk gear
  "Table Top": "#DEBD9C",
  "Table Leg Black": "#2B2B2B",
  Keyboard: "#EEF6D8",
  "Highlight Key": "#747474",
  "Normal Key": "#E7E7E7",
  "Orange Key": "#E78956",
  "Scroll Wheel": "#696969",
  "Body Camera": "#6E6E6E",
  "Handle Camera": "#333333",
  Lens: "#E7E7E7",
  Volume: "#E7E7E7",
  "Body GoXLR": "#2E2E2E",
  "Red Button GoXLR": "#E7564D",
  "Green Button GoXLR": "#57E777",
  Light: "#E7E597",
  "Screen 1": "#E7E7E7",
  "Screen 2": "#E7E7E7",
  coaster: "#4C70E7",
  "microfone foam": "#212121",
  Mousepad: "#464646",

  // Chair
  "Chair feet": "#353535",
  Material: "#4A5CC8", // a brighter take on the curtains' blue

  // Clock, drawer, trash
  White: "#FFFFFF",
  "Clock Hand": "#2D3671",
  "Lid Trash": "#E78D40",
  "Trash Pedal": "#616161",

  // Bike
  "Body Bike": "#303030",
  "Chain Bike": "#5D5D5D",
  "Seat Bike": "#D35100",
  "Tires Bike": "#151515",
  "Radius Bike": "#F07900",
  "Feet Bike": "#F8A145",

  // Air purifier
  "White.001": "#FFFFFF",
  "Air Purifier.001": "#E2E2E2",
  "Body GoXLR.001": "#2E2E2E",

  // Record player
  Gold: "#BD8F76",
  Silver: "#696969",
  Earth: "#6E4F3D",
  Black: "#000000",
  "White.002": "#E7E7E7",

  // Floor lamp
  "Lamp Metal": "#2B2B33",
  "Lamp Shade": "#F3E6D0",

  // Wall sconce above the clock
  "Sconce Metal": "#F2D16B",
  "Sconce Bulb": "#FFE2B0",

  // The phone charging on the desk
  "Phone Body": "#1C1D24",
  "Phone Screen": "#34405F",
  "Phone Stand": "#8C8FA0",
  "Phone Cable": "#E7E7E7",

  // Christmas tree (1 Dec to 15 Jan, src/lighting/season.js)
  "Tree Branches": "#2F5D50",
  "Tree Trunk": "#6B4A3A",
  "Tree Star": "#F2D16B",
  "Tree Bulbs": "#FFD9A0",
  "Ornament Yellow": "#F2D16B",
  "Ornament Navy": "#2D3671",
  "Ornament Lilac": "#A99CC8",
};

// Materials that light up at night, on top of their baked light.
const MATERIAL_GLOW = {
  Light: "#FBFF4D",
  "Lamp Shade": "#FFC98A",
  "Tree Bulbs": "#FFD9A0",
  "Sconce Bulb": "#FFE0B5",
};

export function materialColor(name, isLight) {
  const color = MATERIAL_COLORS[name];
  if (!color) throw new Error(`No room color for material "${name}"`);
  return typeof color === "string" ? color : color[isLight ? "light" : "dark"];
}

export function materialGlow(name) {
  return MATERIAL_GLOW[name] ?? null;
}

// How far daylight lifts a material toward its own color (0 to 1). The air
// purifier sits under the desk's side, where the baked daylight leaves its
// white grey; it should read white, as it did with real lights. At night the
// lift fades out and the table lamp beside it lights it.
const MATERIAL_LIFT = {
  "White.001": 0.6,
  "Air Purifier.001": 0.6,
};

export function materialLift(name) {
  return MATERIAL_LIFT[name] ?? 0;
}
