import { useMemo, useState } from "react";
import { useVideoTexture } from "../../hooks/useVideoTexture";
import { MeshBasicMaterial } from "three";
import Desktop from "../../os/Desktop";
import AboutDocument from "../../os/AboutDocument";
import { useCameraView } from "../../stores/cameraView";
import { anchors } from "../../three/sceneAnchors";
import { planeFromQuad } from "../../three/screenPlane";
import ScreenHtml from "./ScreenHtml";
import { roomClick } from "./roomClick";
import { usesMouse } from "../../utils/pointer";
import { asset } from "../../utils/asset";

const WIDTH_PX = 1024;

// The two desk monitors. The screensaver plays the matrix video on both;
// once the visitor has been to the desk, the left one runs BortaOS and the
// right one shows the about document.
// Where clicking the right screen zooms: nowhere from the room, onto Two
// Worlds from the Cristo, onto the text from the desk.
// From the room the left monitor itself takes the click (with its ring and
// chapter), so its screen has nothing to click there.
function leftScreenZoom(view, setView) {
  if (view === "room") return undefined;
  return () => setView("os");
}

function rightScreenZoom(view, setView) {
  if (view === "room") return undefined;
  const zoom = view === "twoWorlds" ? "twoWorldsText" : "text";
  return () => setView(zoom);
}

export default function Screens({ nodes }) {
  const view = useCameraView((s) => s.view);
  const setView = useCameraView((s) => s.setView);
  // On touch screens the monitors are too small to use: they keep the
  // screensaver and take no taps, and the phone on the desk is chapter 3.
  const [touch] = useState(() => !usesMouse());
  const screensaver = useCameraView((s) => s.screensaver) || touch;

  const video = useVideoTexture(asset("/media/matrix.mp4"));
  const materials = useMemo(() => {
    video.flipY = false;
    return {
      matrix: new MeshBasicMaterial({ map: video }),
      off: new MeshBasicMaterial({ color: "#050507" }),
    };
  }, [video]);
  const material = screensaver ? materials.matrix : materials.off;

  const left = useMemo(() => planeFromQuad(nodes.Cube002_16.geometry), [nodes]);
  const right = useMemo(
    () => planeFromQuad(nodes.Cube002_17.geometry),
    [nodes]
  );

  // From the room only the left monitor is clickable: chapter 3, the
  // developer journey, which the desk view shows on the right monitor. From
  // the desk each screen zooms in: the left to BortaOS, the right to the text.
  const goToDesk = touch ? {} : roomClick(() => setView("desk"), 3);

  return (
    <>
      <mesh
        name="Cube002_16"
        ref={(mesh) => (anchors.leftScreen = mesh)}
        castShadow
        geometry={nodes.Cube002_16.geometry}
        material={material}
        {...goToDesk}
      />
      <mesh
        name="Cube002_17"
        ref={(mesh) => (anchors.rightScreen = mesh)}
        castShadow
        geometry={nodes.Cube002_17.geometry}
        material={material}
      />

      {!screensaver && (
        <>
          <ScreenHtml
            plane={left}
            widthPx={WIDTH_PX}
            active={view === "os"}
            label="Use BortaOS"
            onActivate={leftScreenZoom(view, setView)}
          >
            <Desktop />
          </ScreenHtml>
          <ScreenHtml
            plane={right}
            widthPx={WIDTH_PX}
            active={view === "text" || view === "twoWorldsText"}
            label="Read about Bruno"
            onActivate={rightScreenZoom(view, setView)}
          >
            <AboutDocument />
          </ScreenHtml>
        </>
      )}
    </>
  );
}
