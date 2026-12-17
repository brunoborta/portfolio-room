import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import gsap from "gsap";
import { useCamera } from "../hooks/useCamera";
import { useCameraView } from "../stores/cameraView";
import { anchors } from "../three/sceneAnchors";
import { placePose } from "../three/placePoses";

const ROOM_TARGET = new Vector3(-0.5, 3, -2.5);
const TWEEN = { duration: 1.2, ease: "power2.inOut" };

// The only writer of the camera. In "room" it follows roomPosition (driven
// by the scroll timeline for now); every other place is a pose computed
// from the scene. Tweens always start from the live camera state, so a
// view change mid-tween never jumps.
export default function CameraRig() {
  const { cameraRef, roomPosition } = useCamera();
  const view = useCameraView((s) => s.view);
  const target = useRef(ROOM_TARGET.clone());
  const followRoom = useRef(true);

  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;

    const toRoom = view === "room";
    const pose = toRoom ? null : placePose(view, anchors, camera);
    if (!toRoom && !pose) return;

    followRoom.current = false;
    const fromPosition = camera.position.clone();
    const fromTarget = target.current.clone();
    const progress = { t: 0 };

    const tween = gsap.to(progress, {
      t: 1,
      ...TWEEN,
      onUpdate: () => {
        // Room's end point is read live: the timeline may still be moving.
        const toPosition = toRoom ? roomPosition.current : pose.position;
        const toTarget = toRoom ? ROOM_TARGET : pose.target;
        camera.position.lerpVectors(fromPosition, toPosition, progress.t);
        target.current.lerpVectors(fromTarget, toTarget, progress.t);
      },
      onComplete: () => {
        followRoom.current = toRoom;
      },
    });

    return () => tween.kill();
  }, [view, cameraRef, roomPosition]);

  useFrame(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    if (followRoom.current) {
      camera.position.copy(roomPosition.current);
      target.current.copy(ROOM_TARGET);
    }
    camera.lookAt(target.current);
  });

  return null;
}
