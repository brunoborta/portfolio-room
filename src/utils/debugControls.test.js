import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { button, defaults, folder, useControls } from "./debugControls";

const SCHEMA = {
  perfVisible: { value: false, label: "Show Performance" },
  Câmera: folder(
    {
      fov: { value: 50, min: 10, max: 120, step: 1 },
      "copiar pose": button(() => {}),
    },
    { collapsed: true }
  ),
  Árvore: folder({
    Balanço: folder({ angle: { value: 0.5, min: 0, max: 1.5 } }),
  }),
};

describe("debug controls without #debug", () => {
  it("give each control its default, out of its folders, as leva does", () => {
    expect(defaults(SCHEMA)).toEqual({
      perfVisible: false,
      fov: 50,
      angle: 0.5,
    });
  });

  it("leave the buttons out", () => {
    expect(defaults({ zerar: button(() => {}) })).toEqual({});
  });

  it("answer useControls with the defaults, leva never loaded", () => {
    const { result } = renderHook(() => useControls(SCHEMA));
    expect(result.current).toEqual({ perfVisible: false, fov: 50, angle: 0.5 });
  });
});
