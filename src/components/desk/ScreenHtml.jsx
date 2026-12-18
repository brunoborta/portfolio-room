import { useMemo } from "react";
import { Html } from "@react-three/drei";
import styled from "styled-components";

// drei's transform mode draws 1 CSS px as (distanceFactor ?? 10) / 400
// world units.
const UNITS_PER_PX = 10 / 400;
const LIFT = 0.01;

const Frame = styled.div`
  position: relative;
  overflow: hidden;
  background: #000;
`;

const Content = styled.div`
  width: 100%;
  height: 100%;
  pointer-events: ${({ $active }) => ($active ? "auto" : "none")};

  /* In use, the screen has the normal cursor back (the page around it hides
     it for the custom one, and the cursor property is inherited): the
     arrow, the hand on what is clickable, the text bar in text fields. */
  &[data-native-cursor] {
    cursor: default;
  }
  &[data-native-cursor] :is(input, textarea) {
    cursor: text;
  }
`;

const Glass = styled.button`
  position: absolute;
  inset: 0;
  border: none;
  padding: 0;
  background: transparent;
  cursor: zoom-in;
`;

// Keep pointer events that start on the screen away from the 3D scene's
// handlers and from the exit backdrop.
const stop = (event) => event.stopPropagation();

// Focusing something on the screen (a menu item, a text box) makes the
// browser scroll drei's clipped containers to "show" it at its unscaled
// layout position, which throws the whole screen off the monitor. They never
// scroll on purpose: put them straight back. A callback ref, because drei
// mounts the screen's DOM in a root of its own, after this component.
function holdStill(frame) {
  const containers = [];
  for (let el = frame?.parentElement; el && el !== document.body;) {
    containers.push(el);
    el = el.parentElement;
  }
  const reset = (event) => {
    const el = event.currentTarget;
    if (el.scrollTop || el.scrollLeft) el.scrollTo(0, 0);
  };
  containers.forEach((el) => el.addEventListener("scroll", reset));
  return () =>
    containers.forEach((el) => el.removeEventListener("scroll", reset));
}

// DOM content laid flat on a screen quad. Until the screen is `active` a
// sheet of glass covers it: clicking the glass calls `onActivate`. Without
// `onActivate` there is no glass, and the pointer passes through to the
// room: the monitor in the 3D scene gets the hover and the click.
const ScreenHtml = ({
  plane,
  widthPx,
  active,
  onActivate,
  label,
  children,
}) => {
  const heightPx = Math.round((widthPx * plane.height) / plane.width);
  const position = useMemo(
    () => plane.center.clone().addScaledVector(plane.normal, LIFT),
    [plane]
  );

  return (
    <Html
      transform
      position={position}
      rotation={[0, plane.yaw, 0]}
      scale={plane.width / (widthPx * UNITS_PER_PX)}
      zIndexRange={[40, 30]}
      // drei wraps the screen in a box of its own that takes the pointer
      // unless told otherwise.
      pointerEvents={!active && !onActivate ? "none" : "auto"}
    >
      <Frame
        ref={holdStill}
        style={{ width: widthPx, height: heightPx }}
        onPointerDown={stop}
        onPointerUp={stop}
        onClick={stop}
        onWheel={stop}
      >
        <Content
          $active={active}
          inert={!active}
          data-native-cursor={active || undefined}
        >
          {children}
        </Content>
        {!active && onActivate && (
          <Glass
            type="button"
            aria-label={label}
            data-zoom="in"
            onClick={(event) => {
              event.stopPropagation();
              onActivate();
            }}
          />
        )}
      </Frame>
    </Html>
  );
};

export default ScreenHtml;
