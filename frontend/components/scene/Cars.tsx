import { ExtrudeGeometry, Shape } from "three";
import Instances, { type Instance } from "./Instances";

const COLORS = ["#d5d8e2", "#30384f", "#8c2536", "#24587d", "#eceef6"];

const profile = (points: [number, number][], width: number) => {
  const shape = new Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ExtrudeGeometry(shape, {
    depth: width - 0.2,
    bevelSize: 0.1,
    bevelThickness: 0.1,
    bevelSegments: 2,
  }).translate(0, 0, -(width - 0.2) / 2);
};

const body = profile(
  [
    [-2.2, 0.4],
    [2.2, 0.4],
    [2.25, 0.85],
    [1.5, 1],
    [-1.1, 0.98],
    [-2.2, 0.75],
  ],
  1.85,
);
const cabin = profile(
  [
    [-1.05, 0.95],
    [1.6, 0.95],
    [1, 1.42],
    [-0.25, 1.42],
  ],
  1.55,
);

const at = (car: Instance, x: number, y: number, z: number): [number, number, number] => [
  car.position[0] + x,
  car.position[1] + y,
  car.position[2] + z,
];

export default function Cars({ places }: { places: [x: number, z: number][] }) {
  const cars: Instance[] = places.map(([x, z], index) => ({
    position: [x, 0.05, z],
    color: COLORS[index % COLORS.length],
  }));
  const wheels: Instance[] = cars.flatMap((car) =>
    [-1.35, 1.4].flatMap((x) =>
      [-0.85, 0.85].map((z) => ({ position: at(car, x, 0.36, z), rotation: [Math.PI / 2, 0, 0] }) satisfies Instance),
    ),
  );
  const lights: Instance[] = cars.flatMap((car) =>
    [-0.62, 0.62].flatMap((z) => [
      { position: at(car, -2.28, 0.68, z), scale: [0.08, 0.14, 0.4], color: "#fff0d0" } satisfies Instance,
      { position: at(car, 2.32, 0.78, z), scale: [0.08, 0.12, 0.4], color: "#ff2e4d" } satisfies Instance,
    ]),
  );

  return (
    <group>
      <Instances items={cars}>
        <primitive object={body} attach="geometry" />
        <meshStandardMaterial roughness={0.35} metalness={0.3} />
      </Instances>
      <Instances items={cars.map(({ position }) => ({ position }))}>
        <primitive object={cabin} attach="geometry" />
        <meshStandardMaterial color="#0d1018" roughness={0.2} metalness={0.4} />
      </Instances>
      <Instances items={wheels}>
        <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
        <meshLambertMaterial color="#08090d" />
      </Instances>
      <Instances items={lights}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </Instances>
    </group>
  );
}
