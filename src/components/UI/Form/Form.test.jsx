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
import { useEmailSuccess } from "../../../hooks/useEmailSuccess";

vi.mock("../../../services/contact", () => ({ sendContactMessage: vi.fn() }));

function fillAndSend() {
  fireEvent.change(screen.getByPlaceholderText("Name"), {
    target: { value: "Ada" },
  });
  fireEvent.change(screen.getByPlaceholderText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByPlaceholderText("Message"), {
    target: { value: "Hi!" },
  });
  fireEvent.click(screen.getByRole("button", { name: /send me/i }));
}

afterEach(() => {
  cleanup();
  vi.mocked(sendContactMessage).mockReset();
  useEmailSuccess.setState({ emailSuccess: false });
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
        message: "Hi!",
      })
    );
  });

  it("flags success for the rest of the scene", async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ ok: true });
    render(<Form />);
    fillAndSend();
    await waitFor(() =>
      expect(useEmailSuccess.getState().emailSuccess).toBe(true)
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
    expect(screen.getByPlaceholderText("Message").value).toBe("Hi!");
    expect(useEmailSuccess.getState().emailSuccess).toBe(false);
    expect(screen.getByRole("button", { name: /send me/i })).toBeTruthy();
  });
});
