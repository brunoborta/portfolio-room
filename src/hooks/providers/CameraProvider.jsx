import { useRef } from "react";
import { CameraContext } from "../contexts";

export const CameraProvider = ({ children }) => {
  const cameraRef = useRef(null);

  return (
    <CameraContext.Provider value={{ cameraRef }}>
      {children}
    </CameraContext.Provider>
  );
};
