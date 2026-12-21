import { useForm } from "react-hook-form";
import { findEgg } from "../../../eggs/eggStore";
import { useState } from "react";
import { PushButton } from "../../../os/retro";
import { sendContactMessage } from "../../../services/contact";
import {
  Actions,
  Container,
  FieldError,
  Input,
  StatusLine,
  TextArea,
} from "./styles";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each field's checks, on what was typed without the spaces around it. The
// first one that fails is the message shown.
const RULES = {
  name: (value) => {
    if (!value) return "Who's writing?";
    if (value.length > 100) return "That's a long name. 100 letters at most.";
    return true;
  },
  email: (value) => {
    if (!value) return "Where do I answer?";
    if (!EMAIL.test(value)) return "That email looks off.";
    return true;
  },
  message: (value) => {
    if (!value) return "Say something :)";
    if (value.length < 10) return "A bit more, please.";
    if (value.length > 2000) return "That's a lot. 2000 letters at most.";
    return true;
  },
};

const Form = () => {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [status, setStatus] = useState("idle");

  // A field and its message under it: checked only once a send was tried,
  // then again as it changes.
  const field = (name) => ({
    ...register(name, { validate: (value) => RULES[name](value.trim()) }),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });
  const errorOf = (name) =>
    errors[name] && (
      <FieldError id={`contact-${name}-error`}>
        {errors[name].message}
      </FieldError>
    );

  const onSubmit = async (values) => {
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    setStatus("sending");
    const { ok } = await sendContactMessage({ name, email, message });
    if (!ok) {
      setStatus("failed");
      return;
    }
    setStatus("sent");
    findEgg("email");
    // Leave the confirmation on screen for a moment before clearing.
    setTimeout(() => {
      reset();
      setStatus("idle");
    }, 3000);
  };

  const busy = status === "sending" || status === "sent";

  return (
    // noValidate: the form says what is wrong itself, in BortaOS's voice.
    <Container onSubmit={handleSubmit(onSubmit)} noValidate>
      <Input type="text" placeholder="Name" {...field("name")} />
      {errorOf("name")}
      <Input type="email" placeholder="Email" {...field("email")} />
      {errorOf("email")}
      <TextArea placeholder="Message" {...field("message")} />
      {errorOf("message")}
      <Actions>
        {status === "failed" && (
          <StatusLine $error role="alert">
            Couldn&apos;t send. Try again?
          </StatusLine>
        )}
        {status === "sent" && (
          <StatusLine role="status">Sent! Talk soon.</StatusLine>
        )}
        <PushButton type="submit" disabled={busy}>
          {status === "sending" ? "Sending…" : "Send me!"}
        </PushButton>
      </Actions>
    </Container>
  );
};

export default Form;
