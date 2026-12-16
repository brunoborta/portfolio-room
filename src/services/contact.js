import emailjs from "@emailjs/browser";

// EmailJS runs in the browser; its public key is meant to ship. Abuse is
// limited in the EmailJS dashboard (allowed origins, rate limit).
export async function sendContactMessage({ name, email, message }) {
  try {
    const response = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      { from_name: name, email, message },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    );
    return { ok: response.status === 200 };
  } catch {
    return { ok: false };
  }
}
