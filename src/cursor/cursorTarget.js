import { create } from "zustand";

// What the cursor rings: the object under the pointer and its chapter of
// the story (null for the playful extras).
export const useCursorTarget = create((set) => ({
  target: null,
  clear: () => set({ target: null }),
}));

// Where the in-canvas tracker puts the ring each frame, for the cursor to
// follow without a React render per frame.
export const ringState = { x: 0, y: 0, radius: 0, valid: false };

// Pointer handlers that ring the object they are attached to.
export const hoverRing = (chapter = null) => ({
  onPointerOver: (event) => {
    event.stopPropagation();
    useCursorTarget.setState({
      target: { object: event.eventObject, chapter },
    });
  },
  onPointerOut: (event) => {
    // Moving straight onto another object can fire its over first.
    if (useCursorTarget.getState().target?.object === event.eventObject) {
      useCursorTarget.setState({ target: null });
    }
  },
});
