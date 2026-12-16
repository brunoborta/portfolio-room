import { useContext } from "react";
import { MouseRotationContext } from "./contexts";

export const useMouseRotation = () => useContext(MouseRotationContext);
