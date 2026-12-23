import { useState } from "react";
import { keyframes, styled } from "styled-components";
import { useTheme } from "../../../hooks/useTheme";
import { SKY_REVEAL } from "../../../lighting/lightmaps";

// The sky behind the room, in CSS: the canvas is transparent and this shows
// through it. It took the place of drei's <Sky>, an atmosphere shader worked
// out for every pixel of every frame, for what is on screen a gradient. The
// colors are the ones that shader drew, read off its edges: by day a haze,
// near white on the left, greyer to the right and a shade darker below; at
// night one deep teal.
//
// On each switch the new sky comes in over the old one, growing as a circle
// from the theme toggle.
export default function SkyBackdrop() {
  const isLight = useTheme((s) => s.isLight);
  // The sky the page opens with isn't revealed: it's just there.
  const [last, setLast] = useState({ isLight, switched: false });
  if (last.isLight !== isLight) setLast({ isLight, switched: true });

  const [under, over] = isLight ? ["night", "day"] : ["day", "night"];
  return (
    <Backdrop aria-hidden="true">
      <Layer data-sky={under}>{SKIES[under]}</Layer>
      {/* Keyed by the switch, so each one starts its reveal over. */}
      <Over
        key={`${over}-${last.switched}`}
        data-sky={over}
        data-reveal={last.switched ? "circle" : undefined}
      >
        {SKIES[over]}
      </Over>
    </Backdrop>
  );
}

// The room's light changes in the second half of the reveal (nightTimeline).
const REVEAL = `${SKY_REVEAL}s`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
`;

const Layer = styled.div`
  position: absolute;
  inset: 0;
`;

const Night = styled(Layer)`
  background: #012330;
`;

// The day's bottom edge, left to right.
const DayBelow = styled(Layer)`
  background: linear-gradient(
    to right,
    #e8e7e6 0%,
    #e3e0e0 15%,
    #d6d4d5 30%,
    #c9c8ca 45%,
    #b7b6b8 60%,
    #a9abac 75%,
    #a0a3a7 90%,
    #9d9ea3 100%
  );
`;

// The day's top edge, left to right, fading into the bottom one: it stays
// light most of the way down and darkens near the bottom, as the shader did.
const DayAbove = styled(Layer)`
  background: linear-gradient(
    to right,
    #fffefe 0%,
    #fbfcfc 15%,
    #f3f2f3 30%,
    #e5e8e9 40%,
    #d4dadd 50%,
    #c4cace 60%,
    #b5bec2 70%,
    #abb5ba 80%,
    #a4acb2 90%,
    #9fa9ae 100%
  );
  mask-image: linear-gradient(
    to bottom,
    #000 0%,
    rgba(0, 0, 0, 0.83) 30%,
    rgba(0, 0, 0, 0.7) 50%,
    rgba(0, 0, 0, 0.43) 70%,
    rgba(0, 0, 0, 0.13) 90%,
    transparent 100%
  );
`;

const SKIES = {
  day: (
    <>
      <DayBelow />
      <DayAbove />
    </>
  ),
  night: <Night />,
};

// From the toggle's middle (it sits 1rem in from the top-right corner, 4rem
// by 2rem) out past the farthest corner.
const growIn = keyframes`
  from { clip-path: circle(0 at calc(100% - 3rem) 2rem); }
  to { clip-path: circle(hypot(100vw, 100vh) at calc(100% - 3rem) 2rem); }
`;

const Over = styled(Layer)`
  &[data-reveal="circle"] {
    animation: ${growIn} ${REVEAL} cubic-bezier(0.65, 0, 0.35, 1) both;
  }

  @media (prefers-reduced-motion: reduce) {
    &&[data-reveal] {
      animation: none;
    }
  }
`;
