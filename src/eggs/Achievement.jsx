import { useEffect } from "react";
import { useCameraView } from "../stores/cameraView";
import { keyframes, styled } from "styled-components";
import { chime } from "./chime";
import EggIcon from "./EggIcon";
import { eggById } from "./eggs";
import { useEggs } from "./eggStore";

// The newest easter egg found, as a game achievement: it rises in the
// bottom-right corner with a chime, stays a moment and sinks back. Found
// together, they show one after another. Seated at the monitor it rises
// inside BortaOS (`monitor`), anywhere else on the page (`page`).
export default function Achievement({ place = "page" }) {
  const id = useEggs((s) => s.queue[0]);
  const shown = useEggs((s) => s.shown);
  const atMonitor = useCameraView((s) => s.view === "os");
  const here = (place === "monitor") === atMonitor;

  useEffect(() => {
    if (id && here) chime();
  }, [id, here]);

  if (!id || !here) return null;
  const egg = eggById[id];
  return (
    <Card key={id} role="status" onAnimationEnd={shown} $place={place}>
      <Picture>
        <EggIcon id={id} />
      </Picture>
      <Text>
        <Unlocked>Achievement Unlocked!</Unlocked>
        <Name>{egg.song}</Name>
      </Text>
    </Card>
  );
}

const riseAndSink = keyframes`
  0% { opacity: 0; transform: translateY(120%); }
  10%, 88% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(120%); }
`;

const Card = styled.div`
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  z-index: 60;
  display: flex;
  gap: 0.7em;
  width: min(17em, calc(100% - 3rem));
  padding: 0.55em;
  /* Every size below follows this one. */
  font-size: 0.8rem;
  background: linear-gradient(135deg, #1e2533, #2a3347);
  border: 1px solid #3d4a63;
  border-radius: 0.4rem;
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.35);
  color: #e6ebf5;
  pointer-events: none;
  animation: ${riseAndSink} 4.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation-timing-function: steps(1, end);
  }

  ${({ $place }) =>
    $place === "monitor" &&
    `&& {
      position: absolute;
      right: 12px;
      bottom: 12px;
      z-index: 100000;
      font-size: 11px;
    }`}
`;

const Picture = styled.div`
  flex: none;
  display: grid;
  place-items: center;
  width: 3.4em;
  height: 3.4em;
  background: #11151f;
  border-radius: 0.25rem;

  svg {
    width: 80%;
    height: 80%;
  }
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.25em 0;
  min-width: 0;
`;

const Unlocked = styled.span`
  font-size: 0.8em;
  letter-spacing: 0.04em;
  color: #9fb3d1;
`;

const Name = styled.strong`
  font-size: 1em;
  line-height: 1.2;
`;
