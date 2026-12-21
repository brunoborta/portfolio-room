import styled, { css } from "styled-components";
import { palette, pixelFont, sunken } from "../../../os/retro";

// The form lives inside BortaOS, so it wears the OS's retro look.
export const Container = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: ${pixelFont};
`;

const field = css`
  ${sunken};
  box-sizing: border-box;
  width: 100%;
  border: none;
  padding: 8px 10px;
  font: 400 20px ${pixelFont};
  color: ${palette.ink};

  &::placeholder {
    color: ${palette.shadow};
  }

  &:focus {
    outline: 2px dotted ${palette.ink};
    outline-offset: -6px;
  }

  &[aria-invalid="true"] {
    outline: 2px solid #a01818;
    outline-offset: -2px;
  }
`;

export const Input = styled.input`
  ${field};
  height: 38px;
`;

export const TextArea = styled.textarea`
  ${field};
  height: 120px;
  resize: none;
`;

// What is wrong with the field above it.
export const FieldError = styled.p`
  margin: -6px 0 0;
  font-size: 17px;
  color: #a01818;
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
`;

export const StatusLine = styled.p`
  flex: 1;
  margin: 0;
  font-size: 18px;
  color: ${({ $error }) => ($error ? "#a01818" : "#1f6b1f")};
`;
