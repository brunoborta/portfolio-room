import { useEffect } from "react";
import { keyframes, styled } from "styled-components";
import { chime } from "./chime";
import EggIcon from "./EggIcon";
import { eggById } from "./eggs";
import { useEggs } from "./eggStore";

// The newest easter egg found, as a game achievement: it rises in the
// bottom-right corner with a chime, stays a moment and sinks back. Found
// together, they show one after another.
export default function Achievement() {
  const id = useEggs((s) => s.queue[0]);
  const shown = useEggs((s) => s.shown);

  useEffect(() => {
    if (id) chime();
  }, [id]);

  if (!id) return null;
  const egg = eggById[id];
  return (
    <Card key={id} role="status" onAnimationEnd={shown}>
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
  gap: 0.9rem;
  width: min(22rem, calc(100% - 3rem));
  padding: 0.75rem;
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
`;

const Picture = styled.div`
  flex: none;
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  background: #11151f;
  border-radius: 0.25rem;
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.3rem 0;
  min-width: 0;
`;

const Unlocked = styled.span`
  font-size: 0.8rem;
  letter-spacing: 0.04em;
  color: #9fb3d1;
`;

const Name = styled.strong`
  font-size: 1.05rem;
  line-height: 1.2;
`;
