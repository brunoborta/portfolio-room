import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { MouseRotationProvider } from "./hooks/providers/MouseRotationProvider.jsx";
import { AudioBadgeProvider } from "./hooks/providers/AudioBadgeProvider.jsx";
import { WaveSurferProvider } from "./hooks/providers/WaveSurferProvider.jsx";
import { CameraProvider } from "./hooks/providers/CameraProvider.jsx";
import { loadControls } from "./utils/debugControls.js";
import { loadAnalytics } from "./services/analytics.js";

// With #debug, leva comes first: the room is built with its controls.
await loadControls();
loadAnalytics();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CameraProvider>
      <MouseRotationProvider>
        <AudioBadgeProvider>
          <WaveSurferProvider>
            <App />
          </WaveSurferProvider>
        </AudioBadgeProvider>
      </MouseRotationProvider>
    </CameraProvider>
  </React.StrictMode>
);
