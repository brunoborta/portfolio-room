import { useEffect, useRef, useState } from "react";
import { WaveSurferContext } from "../contexts";
import WaveSurfer from "wavesurfer.js";
import { useTheme } from "../useTheme";
import { useIntro } from "../useIntro";
import { asset } from "../../utils/asset";
import song from "./songPeaks.json";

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
  const loadingCompleted = useIntro((s) => s.loadingCompleted);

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

  // The song waits for the room, so it doesn't slow the first load, but not
  // for the play button: it streams in the background from here, so a slow
  // connection has a head start. The peaks, worked out ahead of time
  // (tools/media/song_peaks.py), draw the waveform without the whole song,
  // which can play as soon as its start arrives.
  useEffect(() => {
    if (!loadingCompleted) return;
    const wavesurfer = wavesurferRef.current;
    if (!wavesurfer) return;
    wavesurfer.getMediaElement().preload = "auto";
    wavesurfer.load(asset("/media/song.mp3"), [song.peaks], song.duration);
  }, [loadingCompleted]);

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
