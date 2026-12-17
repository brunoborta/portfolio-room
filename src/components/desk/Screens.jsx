import { useMemo } from "react";
import { useVideoTexture } from "@react-three/drei";
import { MeshBasicMaterial } from "three";
import Desktop from "../../os/Desktop";
import AboutDocument from "../../os/AboutDocument";
import { useCameraView } from "../../stores/cameraView";
import { anchors } from "../../three/sceneAnchors";
import { planeFromQuad } from "../../three/screenPlane";
import ScreenHtml from "./ScreenHtml";
import { roomClick } from "./roomClick";

const WIDTH_PX = 1024;

// The two desk monitors. The screensaver plays the matrix video on both;
// once the visitor has been to the desk, the left one runs BortaOS and the
// right one shows the about document.
export default function Screens({ nodes }) {
  const view = useCameraView((s) => s.view);
  const setView = useCameraView((s) => s.setView);
  const screensaver = useCameraView((s) => s.screensaver);

  const video = useVideoTexture("/media/matrix.mp4");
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

  // The story's chapters: the right monitor tells the developer journey
  // (2), the left one holds BortaOS and the contact (4). From the room each
  // takes the camera straight to its own screen.
  const goTo = (view, chapter) => roomClick(() => setView(view), chapter);

  return (
    <>
      <mesh
        name="Cube002_16"
        ref={(mesh) => (anchors.leftScreen = mesh)}
        castShadow
        geometry={nodes.Cube002_16.geometry}
        material={material}
        {...goTo("os", 4)}
      />
      <mesh
        name="Cube002_17"
        ref={(mesh) => (anchors.rightScreen = mesh)}
        castShadow
        geometry={nodes.Cube002_17.geometry}
        material={material}
        {...goTo("text", 2)}
      />

      {!screensaver && (
        <>
          <ScreenHtml
            plane={left}
            widthPx={WIDTH_PX}
            active={view === "os"}
            label="Use BortaOS"
            onActivate={() => setView("os")}
          >
            <Desktop />
          </ScreenHtml>
          <ScreenHtml
            plane={right}
            widthPx={WIDTH_PX}
            active={view === "text" || view === "twoWorlds"}
            label="Read about Bruno"
            onActivate={() => setView("text")}
          >
            <AboutDocument />
          </ScreenHtml>
        </>
      )}
    </>
  );
}
