import Button from "../Button";
import { Container, ErrorLine, Input, TextArea } from "./styles";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { Loader } from "../Loader";
import { useEmailSuccess } from "../../../hooks/useEmailSuccess";
import { sendContactMessage } from "../../../services/contact";

const Form = () => {
  const { register, reset, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const { setEmailSuccess } = useEmailSuccess();

  const onSubmit = async ({ name, email, message }) => {
    setLoading(true);
    setFailed(false);
    const { ok } = await sendContactMessage({ name, email, message });
    if (!ok) {
      setLoading(false);
      setFailed(true);
      return;
    }
    setEmailSuccess(true);
    // Leave the success check on screen for a moment before clearing.
    setTimeout(() => {
      reset();
      setLoading(false);
    }, 3000);
  };
  return (
    <Container onSubmit={handleSubmit(onSubmit)}>
      <Input type="text" placeholder="Name" {...register("name")} />
      <Input type="email" {...register("email")} placeholder="Email" />
      <TextArea placeholder="Message" {...register("message")} />
      {failed && (
        <ErrorLine role="alert">Couldn&apos;t send. Try again?</ErrorLine>
      )}
      <Button type="submit" marginTop="0" withArrow={!loading}>
        {loading ? <Loader /> : "Send me!"}
      </Button>
    </Container>
  );
};

export default Form;
