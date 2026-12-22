import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useDebounced } from "./useDebounced";

describe("useDebounced", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("answers the first click and ignores the next ones within the wait", () => {
    const click = vi.fn();
    const { result } = renderHook(() => useDebounced(click, 500));
    result.current();
    result.current();
    expect(click).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(600);
    result.current();
    expect(click).toHaveBeenCalledTimes(2);
  });

  // The bug it was made for: each click re-renders, and a debounce made
  // anew at each render let a double click through.
  it("keeps the wait across renders", () => {
    const click = vi.fn();
    const { result, rerender } = renderHook(() => useDebounced(click, 500));
    result.current();
    rerender();
    result.current();
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("calls the callback of the latest render", () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { result, rerender } = renderHook(
      ({ click }) => useDebounced(click, 500),
      {
        initialProps: { click: first },
      }
    );
    rerender({ click: latest });
    result.current();
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });
});
