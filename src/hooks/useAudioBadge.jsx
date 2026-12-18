import { useContext } from "react";
import { AudioBadgeContext } from "./contexts";

export const useAudioBadge = () => {
  return useContext(AudioBadgeContext);
};
