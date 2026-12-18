import { beforeEach, describe, expect, it } from "vitest";
import { Object3D } from "three";
import { hoverRing, useCursorTarget } from "./cursorTarget";

const target = () => useCursorTarget.getState().target;
const event = (eventObject) => ({ eventObject, stopPropagation() {} });

beforeEach(() => useCursorTarget.setState({ target: null }));

describe("hoverRing", () => {
  it("rings the object it is attached to, with its chapter", () => {
    const chair = new Object3D();
    hoverRing(1).onPointerOver(event(chair));
    expect(target()).toEqual({ object: chair, chapter: 1 });
  });

  it("rings the extras without a number", () => {
    const player = new Object3D();
    hoverRing().onPointerOver(event(player));
    expect(target()).toEqual({ object: player, chapter: null });
  });

  it("lets go when the pointer leaves", () => {
    const chair = new Object3D();
    const handlers = hoverRing(1);
    handlers.onPointerOver(event(chair));
    handlers.onPointerOut(event(chair));
    expect(target()).toBeNull();
  });

  // Moving from one object straight onto another can fire the new one's
  // over before the old one's out.
  it("keeps the new object when the old one's out comes late", () => {
    const chair = new Object3D();
    const cristo = new Object3D();
    hoverRing(1).onPointerOver(event(chair));
    hoverRing(3).onPointerOver(event(cristo));
    hoverRing(1).onPointerOut(event(chair));
    expect(target()).toEqual({ object: cristo, chapter: 3 });
  });
});
