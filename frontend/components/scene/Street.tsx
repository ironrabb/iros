import { AdditiveBlending } from "three";
import { noise } from "@/libs/building";
import { paintTexture } from "@/libs/textures";
import Cars from "./Cars";
import Instances, { type Instance } from "./Instances";

const ROAD_Z = 28;
const ROAD_WIDTH = 11;
const PARKING_X = 27;
const flat: [number, number, number] = [-Math.PI / 2, 0, 0];

const laneMarks: Instance[] = Array.from({ length: 40 }, (_, index) => ({
  position: [(index - 19.5) * 8, 0.06, ROAD_Z],
  scale: [3.5, 0.02, 0.2],
}));

const parkingLines: Instance[] = Array.from({ length: 8 }, (_, index) => ({
  position: [PARKING_X, 0.13, index * 3 - 10.5],
  scale: [5.5, 0.02, 0.15],
}));

const lamps = Array.from({ length: 14 }, (_, index) => ({
  x: (Math.floor(index / 2) - 3) * 18 + 9,
  z: index % 2 ? ROAD_Z + ROAD_WIDTH / 2 + 1 : ROAD_Z - ROAD_WIDTH / 2 - 1,
}));
const lampPoles: Instance[] = lamps.map(({ x, z }) => ({ position: [x, 3, z], scale: [0.18, 6, 0.18] }));
const lampHeads: Instance[] = lamps.map(({ x, z }) => ({ position: [x, 6, z], scale: [1.4, 0.2, 0.6] }));
const lampPools: Instance[] = lamps.map(({ x, z }) => ({ position: [x, 0.16, z], rotation: flat, scale: [15, 15, 1] }));

const parkedCars: [number, number][] = [
  ...[0, 1, 3, 4, 6].map((place): [number, number] => [PARKING_X, place * 3 - 9]),
  [-14, ROAD_Z - 3.6],
  [-34, ROAD_Z + 2.8],
  [38, ROAD_Z + 2.8],
];

const city: Instance[] = Array.from({ length: 44 }, (_, index) => {
  const angle = (index / 44) * Math.PI * 2;
  const radius = 125 + noise(index) * 45;
  const height = 22 + noise(index + 100) * 45;
  return {
    position: [Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius],
    rotation: [0, -angle, 0],
    scale: [14 + noise(index + 200) * 8, height, 13 + noise(index + 300) * 6],
  };
});

const glow = paintTexture(128, 128, (context) => {
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255, 205, 140, 0.55)");
  gradient.addColorStop(1, "rgba(255, 205, 140, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
});

const cityWindows = paintTexture(128, 256, (context) => {
  context.fillStyle = "#1a2138";
  context.fillRect(0, 0, 128, 256);
  for (let row = 0; row < 16; row++) {
    for (let column = 0; column < 8; column++) {
      context.fillStyle = noise(row * 8 + column) < 0.35 ? "#c79a62" : "#232c4a";
      context.fillRect(column * 16 + 4, row * 16 + 4, 8, 8);
    }
  }
});

export default function Street() {
  return (
    <group>
      <mesh rotation={flat}>
        <circleGeometry args={[240, 48]} />
        <meshLambertMaterial color="#23263a" />
      </mesh>
      <mesh position={[4, 0.05, 2]}>
        <boxGeometry args={[64, 0.1, 40]} />
        <meshLambertMaterial color="#6b6470" />
      </mesh>
      <mesh position={[0, 0.02, ROAD_Z]}>
        <boxGeometry args={[320, 0.06, ROAD_WIDTH]} />
        <meshLambertMaterial color="#141726" />
      </mesh>
      <mesh position={[PARKING_X, 0.1, 0]}>
        <boxGeometry args={[7, 0.05, 24]} />
        <meshLambertMaterial color="#1a1e30" />
      </mesh>
      <Instances items={laneMarks}>
        <boxGeometry />
        <meshBasicMaterial color="#8b93b5" />
      </Instances>
      <Instances items={parkingLines}>
        <boxGeometry />
        <meshBasicMaterial color="#8b93b5" />
      </Instances>

      <Instances items={lampPoles}>
        <boxGeometry />
        <meshLambertMaterial color="#566190" />
      </Instances>
      <Instances items={lampHeads}>
        <boxGeometry />
        <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
      </Instances>
      <Instances items={lampPools}>
        <planeGeometry />
        <meshBasicMaterial map={glow} transparent depthWrite={false} blending={AdditiveBlending} />
      </Instances>

      <Cars places={parkedCars} />

      <Instances items={city}>
        <boxGeometry />
        <meshBasicMaterial map={cityWindows} />
      </Instances>
    </group>
  );
}
