import { button, folder, useControls } from "../utils/debugControls";
import { useEggs } from "./eggStore";

// #debug's achievements: a reset, to test from a first visit again.
export default function EggsDebug() {
  useControls({
    Achievements: folder(
      { "zerar todos": button(() => useEggs.getState().reset()) },
      { collapsed: true }
    ),
  });
  return null;
}
