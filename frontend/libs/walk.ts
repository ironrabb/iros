import type { Vector2 } from "three";
import { buildWalls, type PlacedApartment, type Wall } from "./floorPlan";
import { furnishFloor } from "./furniture";

/** Half of the width of a person */
const BODY = 0.22;
const WALL = 0.16;

interface Box {
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
}

interface Circle {
  x: number;
  z: number;
  radius: number;
}

export interface Obstacles {
  outline: Vector2[];
  boxes: Box[];
  circles: Circle[];
}

const wallBox = ({ x, z, length, alongX }: Wall): Box => ({
  x,
  z,
  halfWidth: (alongX ? length + WALL : WALL) / 2,
  halfDepth: (alongX ? WALL : length + WALL) / 2,
});

/** Everything on the floor that a visitor of the apartment cannot walk through */
export function findObstacles(apartment: PlacedApartment, apartments: PlacedApartment[]): Obstacles {
  const { boxes, cushions, cylinders, sofas } = furnishFloor(apartments);
  // Rugs are too low to stop anyone
  const isTall = ({ scale }: { scale?: [number, number, number] }) => scale !== undefined && scale[1] > 0.1;

  return {
    outline: apartment.outline,
    boxes: [
      ...buildWalls(apartments).walls.map(wallBox),
      ...[...boxes, ...cushions].filter(isTall).map(({ position: [x, , z], scale: [width, , depth] = [1, 1, 1] }) => ({
        x,
        z,
        halfWidth: width / 2,
        halfDepth: depth / 2,
      })),
    ],
    circles: [
      ...cylinders
        .filter(isTall)
        .map(({ position: [x, , z], scale: [radius] = [1, 1, 1] }) => ({ x, z, radius }))
        .filter(({ radius }) => radius > 0.1),
      // A round sofa is a row of circles
      ...sofas.flatMap(({ position: [x, , z], rotation, scale: [size] = [1, 1, 1] }) =>
        Array.from({ length: 10 }, (_, index) => {
          const angle = -1.35 + index * 0.3;
          const side = rotation?.[1] ? -1 : 1;
          return {
            x: x + side * Math.cos(angle) * 1.45 * size,
            z: z + Math.sin(angle) * 1.45 * size,
            radius: 0.42 * size,
          };
        }),
      ),
    ],
  };
}

export function isFree(x: number, z: number, { outline, boxes, circles }: Obstacles): boolean {
  // The outline is convex and goes one way around, so inside means the same side of every edge
  const isInside = outline.every((from, index) => {
    const to = outline[(index + 1) % outline.length];
    const [edgeX, edgeZ] = [to.x - from.x, to.y - from.y];
    return edgeX * (z - from.y) - edgeZ * (x - from.x) >= (BODY + WALL / 2) * Math.hypot(edgeX, edgeZ);
  });
  return (
    isInside &&
    boxes.every((box) => {
      const gapX = Math.max(Math.abs(x - box.x) - box.halfWidth, 0);
      const gapZ = Math.max(Math.abs(z - box.z) - box.halfDepth, 0);
      return Math.hypot(gapX, gapZ) >= BODY;
    }) &&
    circles.every((circle) => Math.hypot(x - circle.x, z - circle.z) >= circle.radius + BODY)
  );
}

/** Place behind the entrance door, the visitor looks at the living room */
export function findStart({ center, outline, rooms, toFloor }: PlacedApartment, apartments: PlacedApartment[]) {
  const [left, right] = [Math.min(...outline.map(({ x }) => x)), Math.max(...outline.map(({ x }) => x))];
  const door = buildWalls(apartments).entrances.find(({ x, z }) => {
    const isAcross = x > left && x < right;
    return isAcross && outline.some((point) => point.y === z);
  });
  if (!door) return { x: center.x, z: center.z, yaw: 0 };
  const [x, z] = [door.x, door.z + Math.sign(center.z - door.z) * 0.5];
  const living = rooms.find(({ roomType }) => roomType === "LIVING_ROOM");
  const [livingX, livingZ] = living
    ? toFloor(living.x + living.width / 2, living.z + living.depth / 2)
    : [center.x, center.z];
  return { x, z, yaw: Math.atan2(x - livingX, z - livingZ) };
}
