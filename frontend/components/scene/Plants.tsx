import { DoubleSide, PlaneGeometry } from "three";
import { LOBBY_HEIGHT, noise } from "@/libs/building";
import Instances, { type Instance } from "./Instances";

const LEAVES = 11;

const leaf = new PlaneGeometry(0.75, 3.4, 2, 6).translate(0, 1.7, 0);
const points = leaf.attributes.position;
for (let index = 0; index < points.count; index++) {
  const along = points.getY(index) / 3.4;
  // Narrow at both ends and bent down by its own weight
  points.setX(index, points.getX(index) * Math.sin(Math.PI * (0.12 + along * 0.85)));
  points.setZ(index, along * 3.1);
  points.setY(index, along * 1.3 - along * along * 2.6);
}
leaf.computeVertexNormals();

const palms = [
  ...[-17, -13, -9.5, 9.5, 13, 17].map((x, index) => ({ x, y: 0.1, z: 19.6, height: 6 + noise(index) * 2 })),
  ...[-24, -24, -24, -24].map((x, index) => ({ x, y: 0.1, z: 14 - index * 8, height: 6 + noise(index + 9) * 2 })),
  ...[-17, -14.5, 15, 17].map((x, index) => ({ x, y: LOBBY_HEIGHT, z: 12.5 - index, height: 2.6 + noise(index) })),
];

const trunks: Instance[] = palms.map(({ x, y, z, height }) => ({
  position: [x, y + height / 2, z],
  scale: [1, height, 1],
}));
const leaves: Instance[] = palms.flatMap(({ x, y, z, height }, palm) =>
  Array.from({ length: LEAVES }, (_, index) => {
    const size = (height > 5 ? 1 : 0.6) * (0.85 + noise(palm * 20 + index) * 0.3);
    return {
      position: [x, y + height, z] as [number, number, number],
      rotation: [0, (index / LEAVES) * Math.PI * 2 + palm, 0] as [number, number, number],
      scale: [size, size, size] as [number, number, number],
    };
  }),
);

const bushes: Instance[] = Array.from({ length: 70 }, (_, index) => {
  const onRoof = index >= 30;
  const angle = ((index - 30) / 40) * Math.PI * 2;
  const size = 0.7 + noise(index) * 0.6;
  return {
    position: onRoof
      ? [Math.cos(angle) * 17.6, LOBBY_HEIGHT + 0.3, Math.sin(angle) * 13.6]
      : [(index < 15 ? -1 : 1) * (6 + (index % 15) * 0.95), 0.5, 18.2 + noise(index + 5)],
    scale: [size, size * 0.8, size],
  };
});

export default function Plants() {
  return (
    <group>
      <Instances items={trunks}>
        <cylinderGeometry args={[0.13, 0.22, 1, 7]} />
        <meshLambertMaterial color="#9a7752" emissive="#6b4420" emissiveIntensity={0.4} />
      </Instances>
      <Instances items={leaves}>
        <primitive object={leaf} attach="geometry" />
        <meshLambertMaterial color="#5d7f45" emissive="#2c3a14" emissiveIntensity={0.6} side={DoubleSide} />
      </Instances>
      <Instances items={bushes}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#4c6b3c" emissive="#2c3a14" emissiveIntensity={0.5} />
      </Instances>
    </group>
  );
}
