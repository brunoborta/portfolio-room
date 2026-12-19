import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { Html, useGLTF } from "@react-three/drei";
import { PhoneHomePreview } from "../../os/PhoneOS";
import { useLightmappedMaterials } from "../../lighting/useLightmappedMaterials";
import { useCameraView } from "../../stores/cameraView";
import { anchors } from "../../three/sceneAnchors";
import { usesMouse } from "../../utils/pointer";
import { quadTransform } from "../../utils/quadTransform";
import { useTheme } from "../../hooks/useTheme";
import { darkTheme, lightTheme } from "../../themes";
import { asset } from "../../utils/asset";

// Mesh name in Phone.gltf → material name.
const PARTS = {
  PhoneStandBase: "Phone Stand",
  PhoneStandLip: "Phone Stand",
  PhoneStandRest: "Phone Stand",
  PhoneBody: "Phone Body",
  PhoneCable: "Phone Cable",
};

// The home screen laid over the phone's screen is drawn at the size of the
// visitor's own screen, as PhoneOS will open, then laid in perspective every
// frame onto the 3D screen's corners as the camera sees them: the icons sit
// where the real home screen puts them when it takes over. (drei's 3D CSS
// mode misplaces it in iOS Safari.)

// What a tap on the phone does: from the room it goes to the phone
// (chapter 3 on touch screens), and from the phone it opens its apps.
const NEXT = { room: "phone", phone: "phoneOs" };

// The phone charging on the desk, built by the bake script
// (tools/blender/build_bake_scene.py). With a mouse it is a prop. On
// touch screens, where the monitors are too small to use, it is chapter 3:
// its screen is on, and tapping it opens BortaOS full screen (PhoneOS).
export function Phone(props) {
  const { nodes, materials: gltfMaterials } = useGLTF(
    asset("/models/Phone.gltf")
  );
  const materials = useLightmappedMaterials("Phone", gltfMaterials);
  const [touch] = useState(() => !usesMouse());
  const screen = nodes.PhoneScreen;
  // When on, the screen is BortaOS's background, unlit: the camera flies
  // into it until it fills the view, and the apps open over the same color.
  const isLight = useTheme((s) => s.isLight);
  const glow = (isLight ? lightTheme : darkTheme).colors.screen;

  const tap = (event) => {
    const { view, setView } = useCameraView.getState();
    if (!NEXT[view]) return;
    event.stopPropagation();
    setView(NEXT[view]);
  };
  // At the phone there is no backdrop over the scene (ExitBackdrop): a tap
  // beside the phone goes back to the room.
  const missed = () => {
    const { view, back } = useCameraView.getState();
    if (view === "phone") back();
  };

  return (
    <group
      {...props}
      dispose={null}
      onClick={touch ? tap : undefined}
      onPointerMissed={touch ? missed : undefined}
    >
      {Object.entries(PARTS).map(([name, material]) => {
        const node = nodes[name];
        return (
          <mesh
            key={name}
            name={name}
            geometry={node.geometry}
            material={materials[material]}
            position={node.position}
            rotation={node.rotation}
            scale={node.scale}
          />
        );
      })}
      <mesh
        ref={(mesh) => (anchors.phone = mesh)}
        name="PhoneScreen"
        geometry={screen.geometry}
        material={touch ? undefined : materials["Phone Screen"]}
        position={screen.position}
        rotation={screen.rotation}
        scale={screen.scale}
      >
        {touch && <meshBasicMaterial color={glow} toneMapped={false} />}
      </mesh>
      {/* Always on, so the phone never goes blank. drei draws it over the
          canvas, which is safe while nothing stands between the camera and
          the phone in any view or flight (the microphone was taken out of
          the way for this). */}
      {touch && <HomeScreen />}
    </group>
  );
}

const corner = new Vector3();

// Where the phone screen's corners are on the page, in CSS pixels. Its flat
// plane has them at (-x, -z), (-x, +z), (+x, -z), (+x, +z), and +z is down.
function projectedCorners(mesh, camera, size) {
  const position = mesh.geometry.attributes.position;
  const points = [];
  for (let i = 0; i < 4; i++) {
    corner
      .fromBufferAttribute(position, i)
      .applyMatrix4(mesh.matrixWorld)
      .project(camera);
    points.push({
      x: ((corner.x + 1) / 2) * size.width,
      y: ((1 - corner.y) / 2) * size.height,
    });
  }
  const [topLeft, bottomLeft, topRight, bottomRight] = points;
  return { topLeft, topRight, bottomLeft, bottomRight };
}

// drei leaves the Html at the canvas's top left corner; the transform takes
// it from there onto the screen.
const atCanvasCorner = () => [0, 0];

// Fitted here, in the canvas: drei renders the Html's children in a
// React root of their own, outside it.
function HomeScreen() {
  const ref = useRef(null);
  const page = useThree((s) => s.size);

  useFrame(({ camera, size }) => {
    const mesh = anchors.phone;
    if (!ref.current || !mesh) return;
    const matrix = quadTransform(
      size.width,
      size.height,
      projectedCorners(mesh, camera, size)
    );
    ref.current.style.transform = `matrix3d(${matrix.join(",")})`;
  });

  return (
    <Html
      calculatePosition={atCanvasCorner}
      // Under the chapter card (42) and bar (43); taps go through to the
      // phone itself.
      zIndexRange={[20, 10]}
      pointerEvents="none"
      style={{ pointerEvents: "none" }}
    >
      <div
        ref={ref}
        style={{
          position: "relative",
          width: page.width,
          height: page.height,
          overflow: "hidden",
          transformOrigin: "0 0",
          // Taps go through to the 3D phone under it.
          pointerEvents: "none",
        }}
      >
        <PhoneHomePreview />
      </div>
    </Html>
  );
}

useGLTF.preload(asset("/models/Phone.gltf"));
