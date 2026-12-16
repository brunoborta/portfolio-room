import { useRef } from "react";
import { gsap } from "gsap";
import { TextPlugin } from "gsap/TextPlugin";

import {
  Container,
  Sentence,
  Cursor,
  SentenceWrapper,
  Joke,
  Wrapper,
} from "./styles";

import FancyButton from "../FancyButton";
import { useGSAP } from "@gsap/react";
import { useIntro } from "../../../hooks/useIntro";

gsap.registerPlugin(TextPlugin);

const Intro = () => {
  const textRef = useRef([]);
  const cursorRef = useRef([]);
  const jokeRef = useRef();
  const buttonRef = useRef();
  const tl = useRef(gsap.timeline());
  const tlButton = useRef(gsap.timeline());
  const shakeInterval = useRef();
  const containerRef = useRef();
  const wrapperRef = useRef();
  const { setIntroCompleted, loadingCompleted } = useIntro();

  // The text lifts away and the blur drops to zero: the room behind comes
  // into focus. The overlay is removed once it is fully clear.
  const handleClick = () => {
    clearInterval(shakeInterval.current);
    setIntroCompleted(true);

    gsap
      .timeline()
      .to(wrapperRef.current, {
        y: -80,
        opacity: 0,
        duration: 0.6,
        ease: "power2.in",
      })
      .to(
        containerRef.current,
        {
          "--intro-blur": "0px",
          "--intro-wash": "0%",
          duration: 1.4,
          ease: "power2.inOut",
        },
        "-=0.2"
      )
      .set(containerRef.current, { display: "none" });
  };

  useGSAP(
    () => {
      // Só inicia a animação quando o loading terminar
      if (!loadingCompleted) return;

      if (buttonRef.current) {
        shakeInterval.current = setInterval(() => {
          tlButton.current
            .to(buttonRef.current, {
              rotateZ: 2,
              duration: 0.03,
            })
            .to(buttonRef.current, {
              rotateZ: -2,
              duration: 0.03,
            })
            .to(buttonRef.current, {
              rotateZ: 0,
              duration: 0.03,
            });
        }, 15000);
      }

      tl.current
        .to(cursorRef.current[0], {
          visibility: "visible",
        })
        .to(
          cursorRef.current[0],
          {
            opacity: 0,
            repeat: -1,
            yoyo: true,
            duration: 0.5, // Ajustado para 0.5
            ease: "power2.inOut",
          },
          "<"
        )
        .to(textRef.current[0], {
          duration: 0.7, // Ajustado para 0.7
          text: "Hello there!👋 ",
          ease: "power2.inOut",
          delay: 0.5, // Ajustado para 0.5
        })
        .to(textRef.current[0], {
          duration: 1.5, // Ajustado para 1.5
          text: "Hello there!👋 My name is Bruno Borta!",
          ease: "power2.inOut",
          delay: 1, // Ajustado para 1
        })
        .to(cursorRef.current[0], {
          visibility: "hidden",
          display: "none",
        })
        .to(cursorRef.current[1], {
          visibility: "visible",
        })
        .to(
          cursorRef.current[1],
          {
            opacity: 0,
            repeat: -1,
            yoyo: true,
            duration: 0.5, // Ajustado para 0.5
            ease: "power2.inOut",
          },
          "<"
        )
        .to(textRef.current[1], {
          duration: 0.7, // Ajustado para 0.7
          text: "I am ",
          ease: "power2.inOut",
        })
        .to(jokeRef.current, {
          duration: 0.7, // Ajustado para 0.7
          text: "awesome!",
          ease: "power2.inOut",
          yoyo: true,
          repeat: 1,
          delay: 0.3, // Ajustado para 0.3
          repeatDelay: 0.3, // Ajustado para 0.3
        })
        .to(
          jokeRef.current,
          {
            duration: 0.7, // Ajustado para 0.7
            text: "good haha!",
            ease: "power2.inOut",
            marginLeft: "0.8rem",
            yoyo: true,
            repeat: 1,
            delay: 0.3, // Ajustado para 0.3
            repeatDelay: 0.3, // Ajustado para 0.3
          },
          ">"
        )
        .to(
          jokeRef.current,
          {
            duration: 0.7, // Ajustado para 0.7
            text: "kinda meh 🥲",
            ease: "power2.inOut",
            marginLeft: "0.8rem",
            yoyo: true,
            repeat: 1,
            delay: 0.3, // Ajustado para 0.3
            repeatDelay: 0.7, // Ajustado para 0.7
          },
          ">"
        )
        .to(
          jokeRef.current,
          {
            duration: 0.6,
            text: "your father, Luke. 💀",
            ease: "power2.inOut",
            marginLeft: "0.8rem",
            yoyo: true,
            repeat: 1,
            delay: 0.3, // Ajustado para 0.3
            repeatDelay: 0.4, // Ajustado para 0.7
          },
          ">"
        )
        .to(
          jokeRef.current,
          {
            duration: 1.5, // Ajustado para 1.5
            text: "a creative developer",
            ease: "power2.inOut",
            marginLeft: "0.8rem",
            delay: 0.7, // Ajustado para 0.7
          },
          ">"
        )
        .to(cursorRef.current[1], {
          visibility: "hidden",
          display: "none",
        })
        .to(cursorRef.current[2], {
          visibility: "visible",
        })
        .to(
          cursorRef.current[2],
          {
            opacity: 0,
            repeat: -1,
            yoyo: true,
            duration: 0.5, // Ajustado para 0.5
            ease: "power2.inOut",
          },
          "<"
        )
        .to(
          textRef.current[2],
          {
            duration: 2, // Ajustado para 2
            text: "that loves animations and 3D stuff!",
            ease: "power2.out",
          },
          "<"
        )
        .to(cursorRef.current[2], {
          visibility: "hidden",
          display: "none",
        })
        .to(buttonRef.current, {
          opacity: 1,
          display: "flex",
          duration: 0.7, // Ajustado para 0.7
        });
    },
    { dependencies: [loadingCompleted] }
  );

  return (
    <Container ref={containerRef}>
      <Wrapper ref={wrapperRef}>
        {[...Array(4)].map((_, index) => (
          <SentenceWrapper key={`intro-${index}`}>
            <Sentence ref={(el) => (textRef.current[index] = el)}></Sentence>
            {index === 1 && <Joke ref={jokeRef}></Joke>}
            <Cursor ref={(el) => (cursorRef.current[index] = el)}>_</Cursor>
          </SentenceWrapper>
        ))}
        <FancyButton ref={buttonRef} onClick={handleClick} isVisible={false}>
          I doubt you&apos;ll click me!
        </FancyButton>
      </Wrapper>
    </Container>
  );
};

export default Intro;
