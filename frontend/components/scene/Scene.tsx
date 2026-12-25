"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import Building from "./Building";
import Plants from "./Plants";
import Street from "./Street";

/** Moves the camera back on narrow screens, so the whole building stays below the header */
function CameraPosition() {
  const get = useThree((state) => state.get);
  const isPortrait = useThree((state) => state.size.width < state.size.height);

  useLayoutEffect(() => {
    const { camera } = get();
    const distance = isPortrait ? 1.2 : 1;
    camera.position.set(50 * distance, 15, 92 * distance);
    camera.lookAt(0, isPortrait ? 38 : 35, 0);
  }, [get, isPortrait]);

  return null;
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 45, near: 1, far: 400 }}
      role="img"
      aria-label="20-floor building on an evening street"
    >
      <CameraPosition />
      <fog attach="fog" args={["#2a2742", 110, 320]} />
      {/* The warm ground color imitates the light that shines up on the balconies */}
      <hemisphereLight args={["#8d9ad0", "#ffb066", 1.7]} />
      <directionalLight position={[70, 60, 60]} intensity={0.8} color="#cdd5ff" />
      <pointLight position={[0, 5, 22]} intensity={350} distance={40} color="#ffb870" />
      <Street />
      <Plants />
      <Building />
    </Canvas>
  );
}
