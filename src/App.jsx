import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import Experience from "./components/Experience";
import AudioPlayer from "./components/UI/AudioPlayer";
import Interface from "./components/UI/Interface";
import Navigation from "./components/UI/Navigation";

import { useMouseRotation } from "./hooks/useMouseRotation";

import GlobalStyle from "./globalStyles";

import Intro from "./components/UI/Intro";
import ToggleMode from "./components/UI/ToggleMode";
import LoadingScreen from "./components/UI/LoadingScreen";
import { useIntro } from "./hooks/useIntro";
import { useTheme } from "./hooks/useTheme";
import ExitBackdrop from "./components/UI/ExitBackdrop";

function App() {
  const [hideDebug] = useState(() => window.location.hash !== "#debug");
  const [isLoading, setIsLoading] = useState(true);
  const { handlePointerMove } = useMouseRotation();
  const { setLoadingCompleted } = useIntro();
  const { getActualTheme } = useTheme();

  const handleLoadComplete = () => {
    setIsLoading(false);
    setLoadingCompleted(true);
  };

  return (
    <>
      <GlobalStyle theme={getActualTheme()} />
      <ToggleMode />
      <Intro />
      <Navigation />
      <Leva hidden={hideDebug} />
      <AudioPlayer />
      <Interface />
      <ExitBackdrop />
      <Canvas
        camera={{
          fov: 45,
          near: 0.1,
          far: 200,
          position: [0, 20, 20],
        }}
        dpr={[1, 1.5]}
        // three 0.187 dropped PCFSoftShadowMap and falls back to PCF anyway
        shadows="percentage"
        onPointerMove={handlePointerMove}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
      {isLoading && <LoadingScreen onLoadComplete={handleLoadComplete} />}
    </>
  );
}

export default App;
