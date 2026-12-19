import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { Container, Lead, Name, Note, Welcome } from "./styles";
import { useIntro } from "../../../hooks/useIntro";

// The name rises in, the welcome joins it, and after a hold the three
// pieces leave one by one: the welcome half a second after the name, and
// the note, read last, a second after the welcome.
const IN = { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" };
const HOLD = 1.2;
const OUT = { y: -24, opacity: 0, duration: 0.6, ease: "power2.in" };
const GAP = 0.5;

// The entrance over the blurred room: the name, then the welcome, then the
// blur clears as the room glides in (Experience) and the first chapter's
// card follows (ChapterCard). The overlay is removed once it is clear.
const Intro = () => {
  const containerRef = useRef();
  const nameRef = useRef();
  const welcomeRef = useRef();
  const titleRef = useRef();
  const noteRef = useRef();
  const loadingCompleted = useIntro((s) => s.loadingCompleted);
  const setIntroCompleted = useIntro((s) => s.setIntroCompleted);

  useGSAP(
    () => {
      if (!loadingCompleted) return;
      gsap
        .timeline()
        .to(nameRef.current, IN)
        .to(welcomeRef.current, { ...IN, delay: HOLD + 0.2 })
        .to(nameRef.current, { ...OUT, delay: HOLD })
        .to(titleRef.current, OUT, `<${GAP}`)
        .to(noteRef.current, OUT, `<${GAP * 2}`)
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
        Bruno Borta
      </Name>
      <Welcome ref={welcomeRef}>
        <h2 ref={titleRef}>Welcome to my digital lair.</h2>
        <Note ref={noteRef}>
          Excuse the mess. I wasn&apos;t expecting visitors.
        </Note>
      </Welcome>
    </Container>
  );
};

export default Intro;
