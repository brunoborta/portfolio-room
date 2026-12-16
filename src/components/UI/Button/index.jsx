import { forwardRef } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Container, StyledButton } from "./styles";

// The ref goes on the wrapper so callers can animate the button as a whole.
const Button = forwardRef(function Button(
  {
    children,
    onClick,
    isVisible = true,
    marginTop = "2rem",
    type = "button",
    withArrow = true,
  },
  ref
) {
  return (
    <Container $isVisible={isVisible} $marginTop={marginTop} ref={ref}>
      <StyledButton onClick={onClick} type={type}>
        {children}
        {withArrow && <FiArrowRight className="arrow" aria-hidden="true" />}
      </StyledButton>
    </Container>
  );
});

export default Button;
