import { useEffect, useRef, useState } from "react";
import { folder, useControls } from "../utils/debugControls";
import { useIntro } from "../hooks/useIntro";
import { useTheme } from "../hooks/useTheme";
import { useWaveSurfer } from "../hooks/useWaveSurfer";
import { useAudioBadge } from "../hooks/useAudioBadge";
import { useShowBadge } from "../hooks/useShowBadge";
import { dimTimeline } from "../lighting/lightmaps";
import { useEggs } from "./eggStore";
import { watchSilence } from "./watchSilence";

// The Sound of Silence: two minutes after the intro without a move, the
// music stops and the room falls asleep: dark, its light down to `level`.
// The first move brings it all back as it was. Once found, it isn't watched for again, but in #debug
// it comes back after each wake, to try the controls below.
export default function Silence() {
  const introCompleted = useIntro((s) => s.introCompleted);
  const [debug] = useState(() => window.location.hash === "#debug");
  const [round, setRound] = useState(0);
  const { audioBadgeRef } = useAudioBadge();
  const showHideBadge = useShowBadge();
  const music = useWaveSurfer();
  // The silence comes long after this render: it needs the music as it is
  // then. Kept aside, so a render (each second the song plays) doesn't start
  // the count over.
  const musicRef = useRef();
  musicRef.current = { ...music, showHideBadge };

  const { level, seconds } = useControls({
    Silêncio: folder(
      {
        level: { value: 0.15, min: 0, max: 1, step: 0.05, label: "luz" },
        seconds: { value: 120, min: 3, max: 300, step: 1, label: "segundos" },
      },
      { collapsed: true }
    ),
  });

  useEffect(() => {
    if (!introCompleted) return;
    if (!debug && useEggs.getState().found.includes("silence")) return;
    let wasPlaying;
    // Pauses the song and puts its card away, or the other way round, as
    // the gramophone does.
    const toggleMusic = () => {
      const { isPlaying, handlePlayPause, showHideBadge } = musicRef.current;
      showHideBadge(audioBadgeRef.current, isPlaying, handlePlayPause);
    };
    return watchSilence({
      after: seconds * 1000,
      onSilence: () => {
        useEggs.getState().find("silence");
        wasPlaying = musicRef.current.isPlaying;
        if (wasPlaying) toggleMusic();
        useTheme.getState().fallAsleep();
        dimTimeline(level);
      },
      onWake: () => {
        dimTimeline(1, 0.6);
        useTheme.getState().wakeUp();
        if (wasPlaying) toggleMusic();
        if (debug) setRound((n) => n + 1);
      },
    });
  }, [introCompleted, debug, round, level, seconds, audioBadgeRef]);

  return null;
}
