import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Button from ".";

afterEach(cleanup);

describe("Button", () => {
  it("calls onClick when pressed", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Send me!</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Send me!" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("shows the arrow unless told not to", () => {
    const { container, rerender } = render(<Button>Go</Button>);
    expect(container.querySelector("svg.arrow")).not.toBeNull();
    rerender(<Button withArrow={false}>Go</Button>);
    expect(container.querySelector("svg.arrow")).toBeNull();
  });

  it("forwards the ref to the wrapper so callers can animate it", () => {
    const ref = createRef();
    render(<Button ref={ref}>Go</Button>);
    expect(ref.current.tagName).toBe("DIV");
    expect(ref.current.querySelector("button")).not.toBeNull();
  });

  it("keeps the submit type for forms", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });
});
