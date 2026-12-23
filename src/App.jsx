import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import Experience from "./components/Experience";
import AudioPlayer from "./components/UI/AudioPlayer";

import { useMouseRotation } from "./hooks/useMouseRotation";

import GlobalStyle from "./globalStyles";

import Intro from "./components/UI/Intro";
import ToggleMode from "./components/UI/ToggleMode";
import SkyBackdrop from "./components/UI/SkyBackdrop";
import LoadingScreen from "./components/UI/LoadingScreen";
import { introSkipped, useIntro } from "./hooks/useIntro";
import { useTheme } from "./hooks/useTheme";
import ExitBackdrop from "./components/UI/ExitBackdrop";
import Cursor from "./cursor/Cursor";
import CursorRing from "./cursor/CursorRing";
import ChapterCard from "./story/ChapterCard";
import ChapterBar from "./story/ChapterBar";
import SiteHeader from "./story/SiteHeader";
import TouchChapterCard from "./story/TouchChapterCard";
import PhoneOS from "./os/PhoneOS";
import Achievement from "./eggs/Achievement";
import EggCounter from "./eggs/EggCounter";
import { watchEggs } from "./eggs/watchEggs";
import { watchAnalytics } from "./services/analytics";
import Silence from "./eggs/Silence";
import EggsDebug from "./eggs/EggsDebug";
import DebugPanel from "./components/DebugPanel";

function App() {
  const [skipIntro] = useState(() => introSkipped(window.location.search));
  const [isLoading, setIsLoading] = useState(true);
  const { handlePointerMove } = useMouseRotation();
  const { completeLoading } = useIntro();
  const { getActualTheme } = useTheme();

  useEffect(() => watchEggs(), []);
  useEffect(() => watchAnalytics(), []);

  const handleLoadComplete = () => {
    setIsLoading(false);
    completeLoading(skipIntro);
  };

  return (
    <>
      <GlobalStyle theme={getActualTheme()} />
      <SkyBackdrop />
      <ToggleMode />
      {!skipIntro && <Intro />}
      <DebugPanel />
      <AudioPlayer />
      <ExitBackdrop />
      <Cursor />
      <SiteHeader />
      <ChapterCard />
      <TouchChapterCard />
      <ChapterBar />
      <PhoneOS />
      <EggCounter />
      <Achievement />
      <Silence />
      <EggsDebug />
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
