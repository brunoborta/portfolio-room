import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import ExitBackdrop from ".";
import { useCameraView } from "../../../stores/cameraView";

const view = () => useCameraView.getState().view;
const goTo = (place) => act(() => useCameraView.getState().setView(place));

beforeEach(() => goTo("room"));
afterEach(cleanup);

describe("ExitBackdrop", () => {
  it("is not there while the visitor is looking at the whole room", () => {
    const { queryByTestId } = render(<ExitBackdrop />);
    expect(queryByTestId("exit-backdrop")).toBeNull();
  });

  it("goes back one level when clicked outside the monitor", () => {
    goTo("os");
    const { getByTestId } = render(<ExitBackdrop />);
    fireEvent.click(getByTestId("exit-backdrop"));
    expect(view()).toBe("desk");
  });

  it("goes back one level on Escape", () => {
    goTo("text");
    render(<ExitBackdrop />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(view()).toBe("desk");
  });

  it("ignores Escape in the room", () => {
    render(<ExitBackdrop />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(view()).toBe("room");
  });

  it("ignores other keys", () => {
    goTo("desk");
    render(<ExitBackdrop />);
    fireEvent.keyDown(window, { key: "Enter" });
    expect(view()).toBe("desk");
  });
});
