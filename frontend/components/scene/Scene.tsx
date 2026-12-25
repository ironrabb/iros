"use client";

import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import Building from "./Building";
import Controls from "./Controls";
import FloorInterior from "./FloorInterior";
import FloorPicker from "./FloorPicker";
import Plants from "./Plants";
import Street from "./Street";

// Kept outside the component, so it is not rendered again when another floor is highlighted
const surroundings = (
  <>
    <fog attach="fog" args={["#2a2742", 110, 370]} />
    <pointLight position={[0, 5, 22]} intensity={350} distance={40} color="#ffb870" />
    <Street />
    <Plants />
  </>
);

interface SceneProps {
  selected: number | null;
  onSelect: (floor: number | null) => void;
}

export default function Scene({ selected, onSelect }: SceneProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);

  const selectFloor = (floor: number | null) => {
    setHovered(null);
    onSelect(floor);
  };

  return (
    <>
      <Canvas
        shadows="percentage"
        gl={{ localClippingEnabled: true }}
        dpr={[1, 2]}
        camera={{ fov: 45, near: 1, far: 400 }}
        role="img"
        aria-label="20-floor building on an evening street"
      >
        <Controls floor={selected} />
        {surroundings}
        {/* Outside, the warm ground color imitates the light that shines up on the balconies */}
        <hemisphereLight
          color={selected ? "#fff3e4" : "#8d9ad0"}
          groundColor={selected ? "#cdb79f" : "#ffb066"}
          intensity={selected ? 1.4 : 1.7}
        />
        {!selected && <directionalLight position={[70, 60, 60]} intensity={0.8} color="#cdd5ff" />}
        <Building openFloor={selected} />
        {selected ? (
          <FloorInterior floor={selected} />
        ) : (
          <FloorPicker floor={hovered} labelRef={labelRef} onHover={setHovered} onSelect={selectFloor} />
        )}
      </Canvas>
      {hovered && !selected && (
        <p className="floor" ref={labelRef}>
          Floor {hovered}
        </p>
      )}
    </>
  );
}
