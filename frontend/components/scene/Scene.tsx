"use client";

import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import Building from "./Building";
import Controls from "./Controls";
import FloorPicker from "./FloorPicker";
import Plants from "./Plants";
import Street from "./Street";

// Kept outside the component, so it is not rendered again when another floor is highlighted
const surroundings = (
  <>
    <fog attach="fog" args={["#2a2742", 110, 370]} />
    {/* The warm ground color imitates the light that shines up on the balconies */}
    <hemisphereLight args={["#8d9ad0", "#ffb066", 1.7]} />
    <directionalLight position={[70, 60, 60]} intensity={0.8} color="#cdd5ff" />
    <pointLight position={[0, 5, 22]} intensity={350} distance={40} color="#ffb870" />
    <Street />
    <Plants />
    <Building />
  </>
);

export default function Scene() {
  const [floor, setFloor] = useState<number | null>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);

  return (
    <>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 45, near: 1, far: 400 }}
        role="img"
        aria-label="20-floor building on an evening street"
      >
        <Controls />
        {surroundings}
        <FloorPicker floor={floor} labelRef={labelRef} onChange={setFloor} />
      </Canvas>
      {floor && (
        <p className="floor" ref={labelRef}>
          Floor {floor}
        </p>
      )}
    </>
  );
}
