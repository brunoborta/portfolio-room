import { useRef, useEffect } from "react";
import { Container, SectionBlank } from "./styles";
import { useScroll } from "@react-three/drei";
import gsap from "gsap";
import { useFrame } from "@react-three/fiber";
import { useGSAP } from "@gsap/react";

// Sections
import Hero from "./sections/Hero";
import WorkVault from "./sections/WorkVault";
import DeveloperJourney from "./sections/DeveloperJourney";
import TwoWorlds from "./sections/TwoWorlds";
import { useCameraView } from "../../../stores/cameraView";
// import Navigation from "../Navigation";

const Interface = () => {
  const timeline = useRef(gsap.timeline());
  const mouse = useRef();
  const workVault = useRef();
  const scroll = useScroll();
  const inRoom = useCameraView((s) => s.view === "room");

  // Listener para navegação vinda do Navigation component
  useEffect(() => {
    const handleScrollToSection = (event) => {
      const { scrollPosition } = event.detail;

      if (scroll.el) {
        // Calcular posição alvo
        const targetScroll =
          scrollPosition * (scroll.el.scrollHeight - scroll.el.clientHeight);

        // Animar scroll com GSAP para controle total da velocidade
        gsap.to(scroll.el, {
          scrollTop: targetScroll,
          duration: 2, // 1.5 segundos - scroll mais lento e suave
          ease: "power2.out", // Easing natural e suave
          overwrite: true, // Cancela animação anterior se clicar rapidamente
        });
      }
    };

    window.addEventListener("dreiScrollTo", handleScrollToSection);

    return () => {
      window.removeEventListener("dreiScrollTo", handleScrollToSection);
    };
  }, [scroll]);

  // useFrame combinado para GSAP e Navigation
  const lastOffsetRef = useRef(0);
  useFrame(() => {
    // GSAP Timeline
    if (timeline.current) {
      timeline.current.seek(scroll.offset * timeline.current.duration() * 3);
    }

    // Navigation scroll tracking (otimizado)
    if (scroll.offset !== undefined) {
      const offsetDiff = Math.abs(scroll.offset - lastOffsetRef.current);
      if (offsetDiff > 0.01) {
        // Threshold de 1%
        lastOffsetRef.current = scroll.offset;

        const scrollUpdateEvent = new CustomEvent("dreiScrollUpdate", {
          detail: { offset: scroll.offset },
        });
        window.dispatchEvent(scrollUpdateEvent);
      }
    }
  });

  useGSAP(() => {
    timeline.current.to(mouse.current, {
      opacity: 0,
    });
  });

  return (
    <Container $hidden={!inRoom}>
      <Hero id="hero" mouseRef={mouse} />
      <SectionBlank height="100dvh" />
      <WorkVault id="work-vault" workVaultRef={workVault} />
      <SectionBlank height="100dvh" />
      <DeveloperJourney id="developer-journey" />
      <TwoWorlds id="two-worlds" />
      <SectionBlank height="50dvh" />
      <SectionBlank height="100dvh" />
    </Container>
  );
};

export default Interface;
