import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { Container, Lead, Name, Note, Welcome } from "./styles";
import { useIntro } from "../../../hooks/useIntro";

// Each line rises in, holds, and fades away before the next one.
const IN = { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" };
const OUT = {
  y: -24,
  opacity: 0,
  duration: 0.6,
  ease: "power2.in",
  delay: 1.2,
};

// The entrance over the blurred room: the name, then the welcome, then the
// blur clears as the room glides in (Experience) and the first chapter's
// card follows (ChapterCard). The overlay is removed once it is clear.
const Intro = () => {
  const containerRef = useRef();
  const nameRef = useRef();
  const welcomeRef = useRef();
  const loadingCompleted = useIntro((s) => s.loadingCompleted);
  const setIntroCompleted = useIntro((s) => s.setIntroCompleted);

  useGSAP(
    () => {
      if (!loadingCompleted) return;
      gsap
        .timeline()
        .to(nameRef.current, IN)
        .to(nameRef.current, OUT)
        .to(welcomeRef.current, { ...IN, delay: 0.2 })
        .to(welcomeRef.current, OUT)
        .call(() => setIntroCompleted(true))
        .to(containerRef.current, {
          "--intro-blur": "0px",
          "--intro-wash": "0%",
          duration: 1.4,
          ease: "power2.inOut",
        })
        .set(containerRef.current, { display: "none" });
    },
    { dependencies: [loadingCompleted] }
  );

  return (
    <Container ref={containerRef}>
      <Name ref={nameRef}>
        <Lead>Hey there! My name is </Lead>
        Bruno Borta.
      </Name>
      <Welcome ref={welcomeRef}>
        <h2>Welcome to my digital lair.</h2>
        <Note>Excuse the mess. I wasn&apos;t expecting visitors.</Note>
      </Welcome>
    </Container>
  );
};

export default Intro;
