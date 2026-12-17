import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { createParticles, stepSteam } from "./steam";

export function SteamEffect({ count = 100, isOn = false }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);

  const particles = useMemo(() => createParticles(count), [count]);

  useFrame((state, delta) => {
    timeRef.current += delta * 1000; // Convert to milliseconds

    if (!isOn) timeRef.current = 0; // Restart the stagger for the next on
    stepSteam(particles, isOn, timeRef.current);

    particles.forEach((particle, i) => {
      // Apply transformations
      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.scale.set(
        particle.invisible ? 0 : particle.scale,
        particle.invisible ? 0 : particle.scale,
        particle.invisible ? 0 : particle.scale
      );
      dummy.rotation.set(0, 0, Math.random() * Math.PI);
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[-5.1, 3.5, 1.35]}>
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="white" transparent opacity={0.5} />
      </instancedMesh>
    </group>
  );
}
