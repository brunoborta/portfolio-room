import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import Form from ".";
import { sendContactMessage } from "../../../services/contact";

vi.mock("../../../services/contact", () => ({ sendContactMessage: vi.fn() }));

const MESSAGE = "Hi! Loved the room.";

function fill({ name = "Ada", email = "ada@example.com", message = MESSAGE }) {
  fireEvent.change(screen.getByPlaceholderText("Name"), {
    target: { value: name },
  });
  fireEvent.change(screen.getByPlaceholderText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByPlaceholderText("Message"), {
    target: { value: message },
  });
}

const send = () =>
  fireEvent.click(screen.getByRole("button", { name: /send me/i }));

function fillAndSend(fields = {}) {
  fill(fields);
  send();
}

// The message under a field, found from the field itself.
const errorOf = (placeholder) => {
  const field = screen.getByPlaceholderText(placeholder);
  const id = field.getAttribute("aria-describedby");
  return id ? document.getElementById(id)?.textContent : undefined;
};

afterEach(() => {
  cleanup();
  vi.mocked(sendContactMessage).mockReset();
});

describe("Form", () => {
  it("sends what was typed", async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ ok: true });
    render(<Form />);
    fillAndSend();
    await waitFor(() =>
      expect(sendContactMessage).toHaveBeenCalledWith({
        name: "Ada",
        email: "ada@example.com",
        message: MESSAGE,
      })
    );
  });

  it("confirms when the message was sent", async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ ok: true });
    render(<Form />);
    fillAndSend();
    expect(await screen.findByRole("status")).toHaveProperty(
      "textContent",
      "Sent! Talk soon."
    );
  });

  it("shows an error and keeps the text when sending fails", async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ ok: false });
    render(<Form />);
    fillAndSend();
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Couldn't send. Try again?"
    );
    expect(screen.getByPlaceholderText("Message").value).toBe(MESSAGE);
    expect(screen.getByRole("button", { name: /send me/i })).toBeTruthy();
  });

  describe("checks the fields before sending", () => {
    it("asks for every field when nothing was typed", async () => {
      render(<Form />);
      send();
      await waitFor(() => expect(errorOf("Name")).toBe("Who's writing?"));
      expect(errorOf("Email")).toBe("Where do I answer?");
      expect(errorOf("Message")).toBe("Say something :)");
      expect(sendContactMessage).not.toHaveBeenCalled();
    });

    it("does not count spaces as something typed", async () => {
      render(<Form />);
      fillAndSend({ name: "   ", message: "          " });
      await waitFor(() => expect(errorOf("Name")).toBe("Who's writing?"));
      expect(errorOf("Message")).toBe("Say something :)");
      expect(sendContactMessage).not.toHaveBeenCalled();
    });

    it("refuses an email that isn't one", async () => {
      render(<Form />);
      fillAndSend({ email: "ada@" });
      await waitFor(() =>
        expect(errorOf("Email")).toBe("That email looks off.")
      );
      expect(sendContactMessage).not.toHaveBeenCalled();
    });

    it("asks for a bit more than a few letters", async () => {
      render(<Form />);
      fillAndSend({ message: "Hi!" });
      await waitFor(() =>
        expect(errorOf("Message")).toBe("A bit more, please.")
      );
      expect(sendContactMessage).not.toHaveBeenCalled();
    });

    it("keeps the name and the message within bounds", async () => {
      render(<Form />);
      fillAndSend({ name: "a".repeat(101), message: "a".repeat(2001) });
      await waitFor(() =>
        expect(errorOf("Name")).toBe("That's a long name. 100 letters at most.")
      );
      expect(errorOf("Message")).toBe("That's a lot. 2000 letters at most.");
      expect(sendContactMessage).not.toHaveBeenCalled();
    });

    it("marks the fields wrong for a screen reader", async () => {
      render(<Form />);
      send();
      await waitFor(() =>
        expect(
          screen.getByPlaceholderText("Name").getAttribute("aria-invalid")
        ).toBe("true")
      );
    });

    it("sends the fields without the spaces around them", async () => {
      vi.mocked(sendContactMessage).mockResolvedValue({ ok: true });
      render(<Form />);
      fillAndSend({
        name: "  Ada ",
        email: " ada@example.com ",
        message: ` ${MESSAGE} `,
      });
      await waitFor(() =>
        expect(sendContactMessage).toHaveBeenCalledWith({
          name: "Ada",
          email: "ada@example.com",
          message: MESSAGE,
        })
      );
    });

    it("says nothing before the first try to send", () => {
      render(<Form />);
      fill({ email: "ada@" });
      expect(errorOf("Email")).toBeUndefined();
    });
  });
});
