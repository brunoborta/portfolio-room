import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import Experience from "./components/Experience";
import AudioPlayer from "./components/UI/AudioPlayer";
import Interface from "./components/UI/Interface";
import Navigation from "./components/UI/Navigation";

import { useMouseRotation } from "./hooks/useMouseRotation";

import GlobalStyle from "./globalStyles";
import { Scroll, ScrollControls } from "@react-three/drei";

import Intro from "./components/UI/Intro";
import ToggleMode from "./components/UI/ToggleMode";
import LoadingScreen from "./components/UI/LoadingScreen";
import { useIntro } from "./hooks/useIntro";
import { useTheme } from "./hooks/useTheme";
import { useCameraView } from "./stores/cameraView";
import ExitBackdrop from "./components/UI/ExitBackdrop";

function App() {
  const [hideDebug, setHideDebug] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const { handlePointerMove } = useMouseRotation();
  const { setLoadingCompleted } = useIntro();
  const { getActualTheme } = useTheme();
  const inRoom = useCameraView((s) => s.view === "room");

  const handleLoadComplete = () => {
    setIsLoading(false);
    setLoadingCompleted(true);
  };

  useEffect(() => {
    const debug = window.location.hash;
    if (debug === "#debug") {
      setHideDebug(false);
    }
  }, []);

  return (
    <>
      <GlobalStyle theme={getActualTheme()} />
      <ToggleMode />
      <Intro />
      <Navigation />
      <Leva hidden={hideDebug} />
      <AudioPlayer />
      <ExitBackdrop />
      <Canvas
        camera={{
          fov: 45,
          near: 0.1,
          far: 200,
          position: [0, 20, 20],
        }}
        dpr={[1, 1.5]}
        shadows
        onPointerMove={handlePointerMove}
      >
        <Suspense fallback={null}>
          <ScrollControls damping={0.2} pages={9} enabled={inRoom}>
            <Experience />
            <Scroll html>
              <Interface />
            </Scroll>
          </ScrollControls>
        </Suspense>
      </Canvas>
      {isLoading && <LoadingScreen onLoadComplete={handleLoadComplete} />}
    </>
  );
}

export default App;
