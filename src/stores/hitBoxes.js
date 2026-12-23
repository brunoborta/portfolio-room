import { create } from "zustand";

// Whether the invisible boxes that take the hover and the click show, as
// wireframes: switched on in #debug's panel, to see what each one covers.
export const useHitBoxes = create(() => ({ show: false }));
export const BOX_COLOR = "#ff00ff";
