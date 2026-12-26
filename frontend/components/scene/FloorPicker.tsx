import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { AdditiveBlending, DoubleSide, MathUtils, Vector3 } from "three";
import {
  BALCONY_DEPTH,
  balconyPosition,
  BUILDING_DEPTH,
  BUILDING_WIDTH,
  FLOOR_HEIGHT,
  FLOORS,
  floorAt,
  LOBBY_HEIGHT,
} from "@/libs/building";
import { bandGeometry, roundedOutline, slabGeometry, wallGeometry } from "@/libs/geometry";

// A little wider than the balconies, so the highlight does not flicker with them
const WIDTH = BUILDING_WIDTH + BALCONY_DEPTH * 2 + 0.3;
const DEPTH = BUILDING_DEPTH + BALCONY_DEPTH * 2 + 0.3;
const RADIUS = 5.1;
const LABEL_GAP = 12;

const outline = roundedOutline(WIDTH, DEPTH, RADIUS);
const tower = slabGeometry(outline, FLOORS * FLOOR_HEIGHT);
const wall = wallGeometry(outline, FLOOR_HEIGHT);
const edge = bandGeometry(outline, 0, 0.9999, 0.2, 0.14);

const right = new Vector3();
const labelPoint = new Vector3();

interface FloorPickerProps {
  floor: number | null;
  labelRef: RefObject<HTMLElement | null>;
  onHover: (floor: number | null) => void;
  onSelect: (floor: number | null) => void;
}

/** Highlights the given floor and reports which one is under the mouse, tapped or chosen */
export default function FloorPicker({ floor, labelRef, onHover, onSelect }: FloorPickerProps) {
  // Keeps the label at the right edge of the floor while the building turns, but always on the screen
  useFrame(({ camera, size }) => {
    const label = labelRef.current;
    if (!floor || !label) return;
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    const halfWidth = Math.abs(right.x) * (WIDTH / 2 - RADIUS) + Math.abs(right.z) * (DEPTH / 2 - RADIUS) + RADIUS;
    labelPoint.set(...balconyPosition(floor)).addScaledVector(right, halfWidth);
    labelPoint.y += FLOOR_HEIGHT / 2;
    labelPoint.project(camera);
    const x = ((labelPoint.x + 1) / 2) * size.width + LABEL_GAP;
    const y = ((1 - labelPoint.y) / 2) * size.height - label.offsetHeight / 2;
    const left = MathUtils.clamp(x, 0, size.width - label.offsetWidth - LABEL_GAP);
    const top = MathUtils.clamp(y, 0, size.height - label.offsetHeight);
    label.style.transform = `translate(${left}px, ${top}px)`;
  });

  // The mouse has already highlighted the floor. A finger does it with the first tap and opens the floor with the second.
  const choose = (next: number) => (next === floor ? onSelect(next) : onHover(next));

  return (
    <group>
      <mesh
        geometry={tower}
        position={[0, LOBBY_HEIGHT, 0]}
        visible={false}
        // A pressed button or finger means that the building is being turned
        onPointerMove={(event) => event.buttons === 0 && onHover(floorAt(event.point.y))}
        // A lifted finger also leaves the building, but its floor stays highlighted
        onPointerOut={(event) => event.pointerType === "mouse" && onHover(null)}
        onClick={(event) => event.delta < 6 && choose(floorAt(event.point.y))}
        onPointerMissed={() => onSelect(null)}
      />
      {floor && (
        <group position={balconyPosition(floor)}>
          <mesh geometry={wall}>
            <meshBasicMaterial
              color="#2ec8ff"
              transparent
              opacity={0.3}
              side={DoubleSide}
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
          {[0, FLOOR_HEIGHT - 0.14].map((y) => (
            <mesh key={y} geometry={edge} position={[0, y, 0]}>
              <meshBasicMaterial color="#2ec8ff" toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
