import { useEffect, useMemo, useState } from "react";
import { AdditiveBlending } from "three";
import { STATUS_COLORS } from "@/libs/apartments";
import { WALL_CUT } from "@/libs/building";
import type { PlacedApartment } from "@/libs/floorPlan";
import { bandGeometry, slabGeometry } from "@/libs/geometry";
import { paintTexture } from "@/libs/textures";

const LABEL_WIDTH = 256;
const LABEL_HEIGHT = 96;
/** Height of a label as a part of the screen height, it does not depend on the zoom */
const LABEL_SIZE = 0.036;

interface ApartmentPickerProps {
  apartments: PlacedApartment[];
  selected: string | null;
  onSelect: (apartmentId: string | null) => void;
}

/** Shows the apartment numbers and highlights the apartment under the mouse and the chosen one */
export default function ApartmentPicker({ apartments, selected, onSelect }: ApartmentPickerProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  const items = useMemo(
    () =>
      apartments.map((apartment) => ({
        ...apartment,
        body: slabGeometry(apartment.outline, WALL_CUT),
        floor: slabGeometry(apartment.outline, 0.02),
        edge: bandGeometry(apartment.outline, 0, 1, 0.22, 0.08),
        label: paintTexture(LABEL_WIDTH, LABEL_HEIGHT, (context) => {
          context.fillStyle = "rgba(11, 13, 26, 0.9)";
          context.strokeStyle = STATUS_COLORS[apartment.status];
          context.lineWidth = 6;
          context.beginPath();
          context.roundRect(4, 4, LABEL_WIDTH - 8, LABEL_HEIGHT - 8, 44);
          context.fill();
          context.stroke();
          context.fillStyle = "#e8eaf6";
          context.font = "600 56px system-ui, sans-serif";
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.fillText(String(apartment.number), LABEL_WIDTH / 2, LABEL_HEIGHT / 2 + 4);
        }),
      })),
    [apartments],
  );

  useEffect(
    () => () =>
      items.forEach(({ body, floor, edge, label }) => [body, floor, edge, label].forEach((item) => item.dispose())),
    [items],
  );

  return items.map(({ id, center, body, floor, edge, label }) => (
    <group key={id}>
      <mesh
        geometry={body}
        visible={false}
        onPointerMove={(event) => {
          event.stopPropagation();
          // A pressed button or finger means that the floor is being turned
          if (event.buttons === 0) setHovered(id);
        }}
        onPointerOut={() => setHovered((current) => (current === id ? null : current))}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta < 6) onSelect(id);
        }}
      />
      {(id === hovered || id === selected) && (
        <>
          <mesh geometry={floor} position={[0, 0.04, 0]}>
            <meshBasicMaterial
              color="#2ec8ff"
              transparent
              opacity={0.16}
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
          <mesh geometry={edge} position={[0, WALL_CUT, 0]}>
            <meshBasicMaterial color="#2ec8ff" toneMapped={false} />
          </mesh>
        </>
      )}
      <sprite
        position={[center.x, WALL_CUT + 0.5, center.z]}
        scale={[(LABEL_SIZE * LABEL_WIDTH) / LABEL_HEIGHT, LABEL_SIZE, 1]}
        renderOrder={1}
      >
        <spriteMaterial map={label} sizeAttenuation={false} depthTest={false} toneMapped={false} />
      </sprite>
    </group>
  ));
}
