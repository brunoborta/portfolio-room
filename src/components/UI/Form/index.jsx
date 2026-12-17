import { useForm } from "react-hook-form";
import { useState } from "react";
import { PushButton } from "../../../os/retro";
import { useEmailSuccess } from "../../../hooks/useEmailSuccess";
import { sendContactMessage } from "../../../services/contact";
import { Actions, Container, Input, StatusLine, TextArea } from "./styles";

const Form = () => {
  const { register, reset, handleSubmit } = useForm();
  const [status, setStatus] = useState("idle");
  const { setEmailSuccess } = useEmailSuccess();

  const onSubmit = async ({ name, email, message }) => {
    setStatus("sending");
    const { ok } = await sendContactMessage({ name, email, message });
    if (!ok) {
      setStatus("failed");
      return;
    }
    setEmailSuccess(true);
    setStatus("sent");
    // Leave the confirmation on screen for a moment before clearing.
    setTimeout(() => {
      reset();
      setStatus("idle");
    }, 3000);
  };

  const busy = status === "sending" || status === "sent";

  return (
    <Container onSubmit={handleSubmit(onSubmit)}>
      <Input type="text" placeholder="Name" {...register("name")} />
      <Input type="email" placeholder="Email" {...register("email")} />
      <TextArea placeholder="Message" {...register("message")} />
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
