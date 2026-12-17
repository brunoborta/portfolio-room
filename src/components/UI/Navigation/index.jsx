import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Container, NavigationDot } from "./styles";
import { useIntro } from "../../../hooks/useIntro";
import { useCameraView } from "../../../stores/cameraView";

// One dot per camera place. It stays above the exit backdrop and the
// monitors, so the visitor can jump anywhere from anywhere.
const PLACES = [
  { view: "room", label: "Room" },
  { view: "desk", label: "Desk" },
  { view: "os", label: "BortaOS" },
  { view: "text", label: "About me" },
  { view: "twoWorlds", label: "Two Worlds" },
];

// Zooms that belong to a place keep its dot marked.
const DOT_OF = { twoWorldsText: "twoWorlds" };

const Navigation = () => {
  const containerRef = useRef();
  const { introCompleted } = useIntro();
  const view = useCameraView((s) => s.view);
  const setView = useCameraView((s) => s.setView);
  const current = DOT_OF[view] ?? view;

  // Slide in after the intro, a beat after the theme toggle.
  useGSAP(
    () => {
      if (!introCompleted || !containerRef.current) return;
      gsap.fromTo(
        containerRef.current,
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.3 }
      );
    },
    { dependencies: [introCompleted] }
  );

  return (
    <Container ref={containerRef} style={{ opacity: 0 }} aria-label="Places">
      {PLACES.map((place) => (
        <NavigationDot
          key={place.view}
          type="button"
          $isActive={current === place.view}
          aria-current={current === place.view ? "true" : undefined}
          aria-label={place.label}
          title={place.label}
          onClick={() => setView(place.view)}
        />
      ))}
    </Container>
  );
};

export default Navigation;
