import { beforeEach, describe, expect, it, vi } from "vitest";
import { Object3D } from "three";
import { roomClick } from "./roomClick";
import { useCameraView } from "../../stores/cameraView";
import { useCursorTarget } from "../../cursor/cursorTarget";

const target = () => useCursorTarget.getState().target;
const event = (eventObject) => ({ eventObject, stopPropagation() {} });

beforeEach(() => {
  useCameraView.getState().setView("room");
  useCursorTarget.setState({ target: null });
});

describe("roomClick", () => {
  it("rings the object with its chapter in the room", () => {
    const cristo = new Object3D();
    roomClick(() => {}, 3).onPointerOver(event(cristo));
    expect(target()).toEqual({ object: cristo, chapter: 3 });
  });

  it("does not ring or act once the camera has left the room", () => {
    const action = vi.fn();
    useCameraView.getState().setView("desk");
    const handlers = roomClick(action, 3);
    handlers.onPointerOver(event(new Object3D()));
    handlers.onClick(event(new Object3D()));
    expect(target()).toBeNull();
    expect(action).not.toHaveBeenCalled();
  });

  // The camera flies off on click: a ring left behind would hang in the air.
  it("lets go of the ring when clicked", () => {
    const action = vi.fn();
    const cristo = new Object3D();
    const handlers = roomClick(action, 3);
    handlers.onPointerOver(event(cristo));
    handlers.onClick(event(cristo));
    expect(action).toHaveBeenCalled();
    expect(target()).toBeNull();
  });
});
