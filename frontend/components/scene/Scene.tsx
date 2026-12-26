"use client";

import { skipToken, useQuery } from "@apollo/client/react";
import { Canvas } from "@react-three/fiber";
import { type RefObject, useMemo, useRef, useState } from "react";
import { placeApartments } from "@/libs/floorPlan";
import { GET_FLOOR_ROOMS } from "@/libs/queries";
import ApartmentPicker from "./ApartmentPicker";
import Building from "./Building";
import Controls from "./Controls";
import FloorInterior from "./FloorInterior";
import FloorPicker from "./FloorPicker";
import Plants from "./Plants";
import Street from "./Street";
import Walker, { type Move } from "./Walker";

// Kept outside the component, so it is not rendered again when another floor is highlighted
const surroundings = (
  <>
    <fog attach="fog" args={["#2a2742", 110, 370]} />
    <pointLight
      position={[0, 5, 22]}
      intensity={350}
      distance={40}
      color="#ffb870"
    />
    <Street />
    <Plants />
  </>
);

interface SceneProps {
  selected: number | null;
  onSelect: (floor: number | null) => void;
  apartmentId: string | null;
  onSelectApartment: (apartmentId: string | null) => void;
  isWalking: boolean;
  joystickRef: RefObject<Move>;
}

export default function Scene({
  selected,
  onSelect,
  apartmentId,
  onSelectApartment,
  isWalking,
  joystickRef,
}: SceneProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const labelRef = useRef<HTMLButtonElement>(null);

  const { data } = useQuery(
    GET_FLOOR_ROOMS,
    selected ? { variables: { floor: selected } } : skipToken,
  );
  const list = data?.getApartments.list;
  const apartments = useMemo(
    () => (list ? placeApartments(list) : null),
    [list],
  );
  const apartment = apartments?.find(({ id }) => id === apartmentId) ?? null;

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
        camera={{ fov: 45, near: 1, far: 400, position: [50, 15, 92] }}
        role="img"
        onPointerMissed={() => !isWalking && onSelectApartment(null)}
        aria-label="20-floor building on an evening street"
      >
        {isWalking && selected && apartments && apartment ? (
          <Walker
            floor={selected}
            apartment={apartment}
            apartments={apartments}
            joystickRef={joystickRef}
          />
        ) : (
          <Controls floor={selected} apartment={apartment} />
        )}
        {surroundings}
        {/* Outside, the warm ground color imitates the light that shines up on the balconies */}
        <hemisphereLight
          color={selected ? "#fff3e4" : "#8d9ad0"}
          groundColor={isWalking ? "#fff0dc" : selected ? "#cdb79f" : "#ffb066"}
          intensity={isWalking ? 2.3 : selected ? 1.4 : 1.7}
        />
        {!selected && (
          <directionalLight
            position={[70, 60, 60]}
            intensity={0.8}
            color="#cdd5ff"
          />
        )}
        <Building openFloor={selected} />
        {selected ? (
          <FloorInterior
            floor={selected}
            apartments={apartments}
            isWalking={isWalking}
          >
            {apartments && !isWalking && (
              <ApartmentPicker
                apartments={apartments}
                selected={apartmentId}
                onSelect={onSelectApartment}
              />
            )}
          </FloorInterior>
        ) : (
          <FloorPicker
            floor={hovered}
            labelRef={labelRef}
            onHover={setHovered}
            onSelect={selectFloor}
          />
        )}
      </Canvas>
      {hovered && !selected && (
        // The keyboard has the list of floors in the header
        <button
          type="button"
          className="floor"
          tabIndex={-1}
          ref={labelRef}
          onClick={() => selectFloor(hovered)}
        >
          Floor {hovered}
          <span className="touch"> · Open</span>
        </button>
      )}
    </>
  );
}
