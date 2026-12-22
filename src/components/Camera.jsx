import { useEffect } from "react";
import { useControls, folder } from "../utils/debugControls";
import { PerspectiveCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useCamera } from "../hooks/useCamera";

export default function Camera() {
  const { cameraRef } = useCamera();
  const { set } = useThree();

  // Position and aim belong to the CameraRig; only the lens is tunable here.
  const { fov, near, far } = useControls({
    Câmera: folder(
      {
        fov: { value: 50, min: 10, max: 120, step: 1 },
        near: { value: 0.1, min: 0.1, max: 1000, step: 0.1 },
        far: { value: 100, min: 1, max: 1000, step: 1 },
      },
      { collapsed: true }
    ),
  });

  // Update the camera used by the scene with this camera
  useEffect(() => {
    if (cameraRef.current) {
      set({ camera: cameraRef.current });
    }
  }, [set, cameraRef]);

  // Update the lens
  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.near = near;
      cameraRef.current.far = far;
      cameraRef.current.fov = fov;
      cameraRef.current.updateProjectionMatrix();
    }
  }, [cameraRef, fov, near, far]);

  return (
    <>
      <PerspectiveCamera
        shadows
        ref={cameraRef}
        position={[0.28, 7.68, 13.5]}
        fov={50}
        near={0.1}
        far={40}
      />
    </>
  );
}
