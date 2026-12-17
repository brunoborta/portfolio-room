import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ContactMe from "./ContactMe";

vi.mock("../../services/contact", () => ({ sendContactMessage: vi.fn() }));

afterEach(cleanup);

describe("ContactMe", () => {
  it("links to GitHub and LinkedIn in a new tab", () => {
    render(<ContactMe />);
    const github = screen.getByRole("link", { name: /github/i });
    const linkedin = screen.getByRole("link", { name: /linkedin/i });
    expect(github).toHaveProperty("href", "https://github.com/brunoborta");
    expect(linkedin).toHaveProperty(
      "href",
      "https://www.linkedin.com/in/brunobortagaray/"
    );
    for (const link of [github, linkedin]) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noreferrer");
    }
  });

  it("has the contact form", () => {
    render(<ContactMe />);
    expect(screen.getByRole("button", { name: /send me/i })).toBeTruthy();
  });

  it("has no Instagram link", () => {
    render(<ContactMe />);
    expect(screen.queryByRole("link", { name: /instagram/i })).toBeNull();
  });
});
