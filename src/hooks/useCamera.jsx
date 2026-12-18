import { useContext } from "react";
import { CameraContext } from "./contexts";

export const useCamera = () => {
  return useContext(CameraContext);
};
