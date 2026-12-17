import { useRef } from "react";
import { Vector3 } from "three";
import { CameraContext } from "../contexts";

export const CameraProvider = ({ children }) => {
  const cameraRef = useRef(null);
  // Where the whole-room view puts the camera. The scroll timeline animates
  // this vector; the CameraRig is the only one that moves the camera.
  const roomPosition = useRef(new Vector3(0.5, 9, 18));

  return (
    <CameraContext.Provider value={{ cameraRef, roomPosition }}>
      {children}
    </CameraContext.Provider>
  );
};
