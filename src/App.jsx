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
import { introSkipped, useIntro } from "./hooks/useIntro";
import { useTheme } from "./hooks/useTheme";
import ExitBackdrop from "./components/UI/ExitBackdrop";
import Cursor from "./cursor/Cursor";
import CursorRing from "./cursor/CursorRing";
import ChapterCard from "./story/ChapterCard";

function App() {
  const [hideDebug] = useState(() => window.location.hash !== "#debug");
  const [skipIntro] = useState(() => introSkipped(window.location.search));
  const [isLoading, setIsLoading] = useState(true);
  const { handlePointerMove } = useMouseRotation();
  const { completeLoading } = useIntro();
  const { getActualTheme } = useTheme();

  const handleLoadComplete = () => {
    setIsLoading(false);
    completeLoading(skipIntro);
  };

  return (
    <>
      <GlobalStyle theme={getActualTheme()} />
      <ToggleMode />
      {!skipIntro && <Intro />}
      <Navigation />
      <Leva hidden={hideDebug} />
      <AudioPlayer />
      <Interface />
      <ExitBackdrop />
      <Cursor />
      <ChapterCard />
      <Canvas
        camera={{
          fov: 45,
          near: 0.1,
          far: 200,
          position: [0, 20, 20],
        }}
        dpr={[1, 1.5]}
        onPointerMove={handlePointerMove}
      >
        <Suspense fallback={null}>
          <Experience />
          <CursorRing />
        </Suspense>
      </Canvas>
      {isLoading && <LoadingScreen onLoadComplete={handleLoadComplete} />}
    </>
  );
}

export default App;
