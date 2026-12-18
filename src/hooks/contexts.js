import { createContext } from "react";

// Contexts live apart from their providers so provider files export only
// components, which keeps React Fast Refresh working.
export const AudioBadgeContext = createContext(null);

export const CameraContext = createContext(null);

export const MouseRotationContext = createContext({});

export const WaveSurferContext = createContext({
  waveformRef: null,
  isPlaying: false,
  currentTime: "0:00",
  duration: "0:00",
  handlePlayPause: () => {},
});
