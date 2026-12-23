import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import EggIcon from "./EggIcon";

const fills = (ui) =>
  [...render(ui).container.querySelectorAll("rect")].map((rect) =>
    rect.getAttribute("fill")
  );

// Shake It Off comes from the tree in the holidays and from a fish's jump
// the rest of the year: its icon shows whichever the visitor can find.
describe("EggIcon for Shake It Off", () => {
  it("shows the shaken tree in the holidays", () => {
    const colors = fills(<EggIcon id="shake" season="christmas" />);
    expect(colors).toContain("#2F6B4F");
    expect(colors).not.toContain("#F07A1A");
  });

  it("shows the jumping fish the rest of the year", () => {
    const colors = fills(<EggIcon id="shake" season="normal" />);
    expect(colors).toContain("#F07A1A");
    expect(colors).not.toContain("#2F6B4F");
  });
});
