import { useEffect, useRef, useState } from "react";
import { WaveSurferContext } from "../contexts";
import WaveSurfer from "wavesurfer.js";
import { useTheme } from "../useTheme";
import { asset } from "../../utils/asset";

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
};

export const WaveSurferProvider = ({ children }) => {
  const waveformRef = useRef(null);
  const wavesurferRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { getActualTheme } = useTheme();
  const { textMuted, text } = getActualTheme().colors;
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");

  useEffect(() => {
    const initWaveSurfer = () => {
      try {
        // Initialize WaveSurfer
        wavesurferRef.current = WaveSurfer.create({
          container: waveformRef.current,
          //   cursorColor: "#4353ff",
          // The container sets it: smaller on short screens.
          height: "auto",
          responsive: true,
          barWidth: 3,
          barGap: 2,
          dragToSeek: true,
          hideScrollbar: true,
          url: asset("/media/song.mp3"),
        });

        wavesurferRef.current.on("ready", () => {
          const duration = wavesurferRef.current.getDuration();
          setDuration(formatTime(duration));
        });

        wavesurferRef.current.on("audioprocess", () => {
          const currentTime = wavesurferRef.current.getCurrentTime();
          setCurrentTime(formatTime(currentTime));
        });

        // Loop
        wavesurferRef.current.on("finish", () => {
          wavesurferRef.current.play();
        });
      } catch (error) {
        console.error("An error occurred:", error);
      }
    };

    initWaveSurfer();

    // Clean up on unmount
    return () => {
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
      }
    };
  }, []);

  // Runs after the init effect above, so it also sets the initial colors.
  useEffect(() => {
    wavesurferRef.current?.setOptions({
      waveColor: textMuted,
      progressColor: text,
    });
  }, [textMuted, text]);

  const handlePlayPause = () => {
    wavesurferRef.current.playPause();
    setIsPlaying(!isPlaying);
  };

  return (
    <WaveSurferContext.Provider
      value={{
        waveformRef,
        isPlaying,
        currentTime,
        duration,
        handlePlayPause,
      }}
    >
      {children}
    </WaveSurferContext.Provider>
  );
};
