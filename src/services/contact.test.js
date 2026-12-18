import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import emailjs from "@emailjs/browser";
import { sendContactMessage } from "./contact";

vi.mock("@emailjs/browser", () => ({ default: { send: vi.fn() } }));

const message = { name: "Ada", email: "ada@example.com", message: "Hi!" };

describe("sendContactMessage", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service_test");
    vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template_test");
    vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "public_test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(emailjs.send).mockReset();
  });

  it("sends the form fields with the EmailJS keys from the env", async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 200 });

    await sendContactMessage(message);

    expect(emailjs.send).toHaveBeenCalledWith(
      "service_test",
      "template_test",
      { from_name: "Ada", email: "ada@example.com", message: "Hi!" },
      "public_test"
    );
  });

  it("reports success on status 200", async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 200 });
    await expect(sendContactMessage(message)).resolves.toEqual({ ok: true });
  });

  it("reports failure on any other status", async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 400 });
    await expect(sendContactMessage(message)).resolves.toEqual({ ok: false });
  });

  it("reports failure instead of throwing when EmailJS rejects", async () => {
    vi.mocked(emailjs.send).mockRejectedValue(new Error("network"));
    await expect(sendContactMessage(message)).resolves.toEqual({ ok: false });
  });
});
