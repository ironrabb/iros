import { memo, useLayoutEffect, useRef } from "react";
import { DoubleSide, type Group, Mesh, Plane, Vector3 } from "three";
import {
  BALCONY_DEPTH,
  balconyPosition,
  BUILDING_DEPTH,
  BUILDING_HEIGHT,
  BUILDING_WIDTH,
  FLOOR_HEIGHT,
  FLOORS,
  LOBBY_HEIGHT,
  floorY,
  noise,
  ROOM_FLOOR,
} from "@/libs/building";
import { bandGeometry, roundedOutline, slabGeometry, wallGeometry } from "@/libs/geometry";
import { fillGradient, paintTexture } from "@/libs/textures";
import Instances, { type Instance } from "./Instances";
import NeonSign from "./NeonSign";

const STONE = "#d9c4a6";
const GLOW = "#ffd9a0";
const PODIUM_WIDTH = 38;
const PODIUM_DEPTH = 30;

const glassOutline = roundedOutline(BUILDING_WIDTH, BUILDING_DEPTH, 3);
const balconyOutline = roundedOutline(BUILDING_WIDTH + BALCONY_DEPTH * 2, BUILDING_DEPTH + BALCONY_DEPTH * 2, 5);
const podiumOutline = roundedOutline(PODIUM_WIDTH, PODIUM_DEPTH, 3);

const glassWall = wallGeometry(glassOutline, FLOORS * FLOOR_HEIGHT);
const balconySlab = slabGeometry(balconyOutline, 0.35);
const balconyLight = bandGeometry(balconyOutline, 0, 0.9999, 0.5, 0.08);
const podiumWall = wallGeometry(podiumOutline, LOBBY_HEIGHT);
const podiumRoof = slabGeometry(roundedOutline(PODIUM_WIDTH + 1.6, PODIUM_DEPTH + 1.6, 3.8), 0.9);
const podiumLight = bandGeometry(roundedOutline(PODIUM_WIDTH + 1.6, PODIUM_DEPTH + 1.6, 3.8), 0, 0.9999, 0.6, 0.1);
const crown = bandGeometry(balconyOutline, 0, 0.9999, 1.2, 2.4);

// Solid parapets with openings in different places, so the facade is not the same on every floor
const parapets = [
  [
    [0.03, 0.4],
    [0.52, 0.94],
  ],
  [
    [0.12, 0.62],
    [0.74, 1.02],
  ],
  [
    [0.0, 0.27],
    [0.36, 0.83],
  ],
  [
    [0.2, 0.7],
    [0.8, 1.1],
  ],
].map((parts) => parts.map(([from, to]) => bandGeometry(balconyOutline, from, to, 0.25, 1.05)));

const balconies: Instance[] = Array.from({ length: FLOORS }, (_, index) => ({
  position: balconyPosition(index + 1),
}));
const parapetItems = parapets.map((_, variant) => balconies.filter((_, index) => index % parapets.length === variant));
const balconyLights: Instance[] = balconies.map(({ position: [x, y, z] }) => ({ position: [x, y - 0.09, z] }));

const fins: Instance[] = [];
for (let x = -16; x <= 16; x += 1.3) {
  for (const side of [-1, 1]) {
    const isHall = side === 1 && Math.abs(x) < 8.5;
    if (!isHall)
      fins.push({ position: [x, LOBBY_HEIGHT / 2, side * (PODIUM_DEPTH / 2 + 0.25)], scale: [0.35, 9, 0.5] });
  }
}
for (let z = -12; z <= 12; z += 1.3) {
  for (const side of [-1, 1]) {
    fins.push({ position: [side * (PODIUM_WIDTH / 2 + 0.25), LOBBY_HEIGHT / 2, z], scale: [0.5, 9, 0.35] });
  }
}

const glassTexture = paintTexture(2048, 1280, (context) => {
  const columns = 52;
  const width = 2048 / columns;
  const height = 1280 / FLOORS;
  context.fillStyle = "#17141a";
  context.fillRect(0, 0, 2048, 1280);
  for (let floor = 0; floor < FLOORS; floor++) {
    for (let column = 0; column < columns; column++) {
      // Two or three panes in a row belong to one room
      const room = noise(floor * 31 + Math.floor(column / 2.6));
      const colors =
        room < 0.5
          ? ["#ffe3b0", "#f0a95c", "#8a5226"]
          : room < 0.72
            ? ["#d69a5a", "#7d4c2a", "#3a2620"]
            : ["#6b4a3a", "#2a2630", "#1a1c2b"];
      fillGradient(context, [column * width + 1.5, floor * height + 4, width - 3, height - 5], colors);
      if (noise(floor * 77 + column) < 0.18) {
        context.fillStyle = "rgba(255, 240, 215, 0.35)";
        context.fillRect(column * width + 3, floor * height + 6, width * 0.4, height - 8);
      }
    }
  }
});

const podiumTexture = paintTexture(16, 128, (context) =>
  fillGradient(context, [0, 0, 16, 128], ["#e0a767", "#8c6644", "#7d5b40", "#f0b878"]),
);

const hallTexture = paintTexture(1024, 512, (context) => {
  fillGradient(context, [0, 0, 1024, 512], ["#ffe9c4", "#f5bd78", "#c98444"]);
  for (let index = 0; index < 26; index++) {
    context.fillStyle = `rgba(110, 62, 28, ${0.12 + noise(index) * 0.3})`;
    context.fillRect(noise(index + 50) * 1000, 250 + noise(index + 90) * 120, 20 + noise(index + 7) * 50, 260);
  }
  context.fillStyle = "#4a3323";
  for (let x = 0; x <= 1024; x += 64) context.fillRect(x - 3, 0, 6, 512);
  for (const y of [0, 230, 504]) context.fillRect(0, y, 1024, 7);
});

/** With an open floor everything above it is cut away, only its balcony stays */
function Building({ openFloor }: { openFloor: number | null }) {
  const ref = useRef<Group>(null);
  const front = PODIUM_DEPTH / 2;
  // The facade is darker around an open floor, so the rooms stand out
  const stone = openFloor ? "#75695c" : STONE;

  useLayoutEffect(() => {
    const down = new Vector3(0, -1, 0);
    const glassCut = openFloor ? [new Plane(down, floorY(openFloor) + ROOM_FLOOR - 0.02)] : null;
    const cut = openFloor ? [new Plane(down, floorY(openFloor) + FLOOR_HEIGHT / 2)] : null;
    ref.current?.traverse((object) => {
      if (object instanceof Mesh) object.material.clippingPlanes = object.geometry === glassWall ? glassCut : cut;
    });
  }, [openFloor]);

  return (
    <group ref={ref}>
      <mesh geometry={glassWall} position={[0, LOBBY_HEIGHT, 0]}>
        <meshBasicMaterial map={glassTexture} side={DoubleSide} />
      </mesh>
      <Instances items={balconies}>
        <primitive object={balconySlab} attach="geometry" />
        <meshLambertMaterial color={stone} />
      </Instances>
      <Instances items={balconyLights}>
        <primitive object={balconyLight} attach="geometry" />
        <meshBasicMaterial color={GLOW} toneMapped={false} />
      </Instances>
      {parapets.map((parts, variant) =>
        parts.map((geometry, part) => (
          <Instances key={`${variant}-${part}`} items={parapetItems[variant]}>
            <primitive object={geometry} attach="geometry" />
            <meshLambertMaterial color={stone} />
          </Instances>
        )),
      )}

      {/* Crown */}
      <mesh geometry={balconySlab} position={[0, BUILDING_HEIGHT, 0]}>
        <meshLambertMaterial color={stone} />
      </mesh>
      <mesh geometry={balconyLight} position={[0, BUILDING_HEIGHT - 0.1, 0]}>
        <meshBasicMaterial color={GLOW} toneMapped={false} />
      </mesh>
      <mesh geometry={crown} position={[0, BUILDING_HEIGHT + 0.3, 0]}>
        <meshLambertMaterial color="#f0dcbc" emissive="#ffb565" emissiveIntensity={0.35} />
      </mesh>

      {/* Podium */}
      <mesh geometry={podiumWall}>
        <meshBasicMaterial map={podiumTexture} side={DoubleSide} />
      </mesh>
      <Instances items={fins}>
        <boxGeometry />
        <meshLambertMaterial color={stone} />
      </Instances>
      <mesh geometry={podiumRoof} position={[0, LOBBY_HEIGHT - 0.9, 0]}>
        <meshLambertMaterial color={stone} />
      </mesh>
      <mesh geometry={podiumLight} position={[0, LOBBY_HEIGHT - 1, 0]}>
        <meshBasicMaterial color={GLOW} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.9, front + 0.2]}>
        <boxGeometry args={[16.5, 7.8, 1]} />
        <meshBasicMaterial map={hallTexture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.6, front + 2.4]}>
        <boxGeometry args={[7, 0.35, 4]} />
        <meshLambertMaterial color={stone} />
      </mesh>
      <mesh position={[0, 3.38, front + 2.4]}>
        <boxGeometry args={[6.6, 0.08, 3.6]} />
        <meshBasicMaterial color={GLOW} toneMapped={false} />
      </mesh>
      <NeonSign text="IROS" color="#ff2e4d" width={9} position={[0, 5.6, front + 1.2]} />
    </group>
  );
}

export default memo(Building);
