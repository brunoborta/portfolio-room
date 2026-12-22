import { useEffect, useMemo, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { button, folder, useControls } from "../utils/debugControls";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import gsap from "gsap";
import { useCamera } from "../hooks/useCamera";
import { useCameraView } from "../stores/cameraView";
import { anchors } from "../three/sceneAnchors";
import { placePose } from "../three/placePoses";
import { backOffFor } from "../three/poses";
import { describePose, freeCamera } from "../three/freeCamera";

// As framed at fov 40 from (0.5, 9, 18), but at the scene's fov 50: closer
// along the same line of sight. (A narrower lens made the Cristo view back
// off until the chair stood in front of it.)
const ROOM_POSITION = new Vector3(0.28, 7.68, 13.5);
const ROOM_TARGET = new Vector3(-0.5, 3, -2.5);
const ROOM_UP = new Vector3(0, 1, 0);
// The room pose shows the whole room down to this aspect; a taller window
// (a phone, a tablet upright) backs the camera off to keep its width.
const ROOM_MIN_ASPECT = 1;
const TWEEN = { duration: 1.2, ease: "power2.inOut" };

// The only writer of the camera. "room" is a fixed pose; every other place
// is a pose computed from the scene. Tweens always start from the live
// camera state, so a view change mid-tween never jumps.
export default function CameraRig() {
  const { cameraRef } = useCamera();
  const view = useCameraView((s) => s.view);
  // A resize changes the lens aspect, so the pose is refit.
  const { width, height } = useThree((s) => s.size);
  const target = useRef(ROOM_TARGET.clone());
  // The monitors lean a little; their poses tilt the camera with them.
  const up = useRef(ROOM_UP.clone());
  const followRoom = useRef(true);
  const controlsRef = useRef();

  // #debug: a free camera to get close, and its pose to paste.
  const { free } = useControls({
    Câmera: folder(
      {
        free: { value: false, label: "livre" },
        "copiar pose": button(() => {
          const pose = describePose(cameraRef.current.position, target.current);
          console.log(pose);
          navigator.clipboard?.writeText(pose).catch(() => {});
        }),
      },
      { collapsed: true }
    ),
  });
  freeCamera.on = free;
  const roomPosition = useMemo(
    () =>
      backOffFor(ROOM_POSITION, ROOM_TARGET, width / height, ROOM_MIN_ASPECT),
    [width, height]
  );

  useEffect(() => {
    const camera = cameraRef.current;
    // Leaving the free camera, it flies back to the view from where it is.
    if (!camera || free) return;

    const toRoom = view === "room";
    const pose = toRoom ? null : placePose(view, anchors, camera);
    if (!toRoom && !pose) return;

    followRoom.current = false;
    const fromPosition = camera.position.clone();
    const fromTarget = target.current.clone();
    const fromUp = up.current.clone();
    const progress = { t: 0 };

    const tween = gsap.to(progress, {
      t: 1,
      ...TWEEN,
      onUpdate: () => {
        const toPosition = toRoom ? roomPosition : pose.position;
        const toTarget = toRoom ? ROOM_TARGET : pose.target;
        const toUp = toRoom ? ROOM_UP : pose.up;
        camera.position.lerpVectors(fromPosition, toPosition, progress.t);
        target.current.lerpVectors(fromTarget, toTarget, progress.t);
        up.current.lerpVectors(fromUp, toUp, progress.t).normalize();
      },
      onComplete: () => {
        followRoom.current = toRoom;
      },
    });

    return () => tween.kill();
  }, [view, cameraRef, width, height, roomPosition, free]);

  useFrame(() => {
    const camera = cameraRef.current;
    if (!camera || free) return;
    if (followRoom.current) {
      camera.position.copy(roomPosition);
      target.current.copy(ROOM_TARGET);
      up.current.copy(ROOM_UP);
    }
    camera.up.copy(up.current);
    camera.lookAt(target.current);
  });

  return free ? (
    <OrbitControls
      ref={controlsRef}
      camera={cameraRef.current}
      target={target.current.clone()}
      enableDamping
      onChange={() => target.current.copy(controlsRef.current.target)}
    />
  ) : null;
}
