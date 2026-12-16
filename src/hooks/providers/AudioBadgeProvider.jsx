import { useRef } from "react";
import { AudioBadgeContext } from "../contexts";

export const AudioBadgeProvider = ({ children }) => {
  const audioBadgeRef = useRef(null);

  return (
    <AudioBadgeContext.Provider value={{ audioBadgeRef }}>
      {children}
    </AudioBadgeContext.Provider>
  );
};
