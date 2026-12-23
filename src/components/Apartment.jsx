import { useRef } from "react";
import * as THREE from "three";
import { Chair } from "./models/Chair";
import { Clock } from "./models/Clock";
import { Drawer } from "./models/Drawer";
import { Purifier } from "./models/Purifier";
import { Room } from "./models/Room";
import { Table } from "./models/Table";
import { Phone } from "./models/Phone";
import { Trash } from "./models/Trash";
import { Player } from "./models/Player";
import { Lamp } from "./models/Lamp";
import { Tree } from "./models/Tree";
import { Aquarium } from "./models/Aquarium";
import { Sconce } from "./models/Sconce";
import { SEASON } from "../lighting/season";
import { useFrame } from "@react-three/fiber";

import { useMouseRotation } from "../hooks/useMouseRotation";
import { useTheme } from "../hooks/useTheme";
import { useCameraView } from "../stores/cameraView";
import { freeCamera } from "../three/freeCamera";

function Apartment() {
  const apartmentRef = useRef();
  const currentRotation = useRef({ x: 0, y: 0 });
  const { targetRotation } = useMouseRotation();
  const smoothFactor = 0.1;
  const lerpFactor = 0.1;
  const { getActualTheme } = useTheme();

  useFrame(() => {
    // Freeze the mouse parallax while the camera is at a desk place, so the
    // pose it framed stays put, and while #debug's free camera moves.
    const inRoom = useCameraView.getState().view === "room";
    if (apartmentRef.current && inRoom && !freeCamera.on) {
      currentRotation.current.x = THREE.MathUtils.lerp(
        currentRotation.current.x,
        targetRotation.current.x,
        lerpFactor
      );

      currentRotation.current.y = THREE.MathUtils.lerp(
        currentRotation.current.y,
        targetRotation.current.y,
        lerpFactor
      );

      apartmentRef.current.rotation.x =
        currentRotation.current.x * smoothFactor;
      apartmentRef.current.rotation.y =
        currentRotation.current.y * smoothFactor;
    }
  });

  return (
    <group ref={apartmentRef}>
      <mesh position-z={-7}>
        <meshBasicMaterial
          color={getActualTheme().colors.surface}
          toneMapped={false}
        />
        <circleGeometry args={[5, 64, 64]} />
      </mesh>
      <Room />
      <Chair />
      <Clock />
      {/* Only the current season's model and lightmaps are downloaded. */}
      {SEASON === "christmas" ? <Tree /> : <Aquarium />}
      <Drawer />
      <Purifier />
      <Table />
      <Phone />
      <Trash />
      <Player />
      <Lamp />
      <Sconce />
    </group>
  );
}

export default Apartment;
