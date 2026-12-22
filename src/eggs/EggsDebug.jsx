import { button, folder, useControls } from "../utils/debugControls";
import { resetEggs } from "./resetEggs";

// #debug's achievements: a reset, to test from a first visit again.
export default function EggsDebug() {
  useControls({
    Achievements: folder(
      { "zerar todos": button(resetEggs) },
      { collapsed: true }
    ),
  });
  return null;
}
