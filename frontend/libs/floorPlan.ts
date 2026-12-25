import { Vector2 } from "three";
import { BUILDING_DEPTH, BUILDING_WIDTH } from "./building";
import { roundedOutline } from "./geometry";
import type { ApartmentStatus, FloorApartment, LayoutRoom, RoomType } from "./queries";

/** Corner of an apartment on the floor. Turned apartments have their windows at the front of the building. */
interface Place {
  x: number;
  z: number;
  turned: boolean;
}

// By the last two digits of the apartment number
const PLACES: Record<number, Place> = {
  1: { x: 6, z: -9, turned: false },
  2: { x: -12, z: -9, turned: false },
  3: { x: 12, z: 9, turned: true },
  4: { x: 0, z: 9, turned: true },
};

export interface PlacedApartment {
  id: string;
  number: number;
  status: ApartmentStatus;
  center: { x: number; z: number };
  /** Distance from the center to the corners */
  radius: number;
  /** Border of the apartment, rounded where it lies at a corner of the building. y is depth. */
  outline: Vector2[];
  rooms: LayoutRoom[];
  turned: boolean;
  toFloor: (x: number, z: number) => [x: number, z: number];
}

/** Straight piece of a wall, x and z are its middle */
export interface Wall {
  x: number;
  z: number;
  length: number;
  alongX: boolean;
}

interface Edge {
  /** Grid line and position of a one metre edge on it */
  line: number;
  at: number;
  alongX: boolean;
}

const CORRIDOR = "corridor";
const CORE = "core";
const OPEN_ROOMS: RoomType[] = ["LIVING_ROOM", "HALL"];

export const glassOutline = roundedOutline(BUILDING_WIDTH, BUILDING_DEPTH, 3);

/** Part of the building between two corners of an apartment */
function cutOutline([x1, z1]: [number, number], [x2, z2]: [number, number]): Vector2[] {
  const [left, right] = [Math.min(x1, x2), Math.max(x1, x2)];
  const [back, front] = [Math.min(z1, z2), Math.max(z1, z2)];
  const corners = [left, right].flatMap((x) => [back, front].map((z) => new Vector2(x, z)));
  const isBuildingCorner = ({ x, y }: Vector2) =>
    Math.abs(x) === BUILDING_WIDTH / 2 && Math.abs(y) === BUILDING_DEPTH / 2;
  const points = [
    ...corners.filter((corner) => !isBuildingCorner(corner)),
    ...glassOutline.filter(({ x, y }) => x > left && x < right && y > back && y < front),
  ];
  // The shape is convex, so its border goes around the middle. The same direction as in roundedOutline.
  const middle = new Vector2((left + right) / 2, (back + front) / 2);
  return points.sort((a, b) => angle(a, middle) - angle(b, middle));
}

const angle = (point: Vector2, middle: Vector2) => Math.atan2(point.y - middle.y, point.x - middle.x);

export const isCore = (x: number, z: number) => x > -3 && x < 6 && z < -2;

export function placeApartments(apartments: FloorApartment[]): PlacedApartment[] {
  return apartments.flatMap(({ _id, apartmentNumber, apartmentStatus, layoutData }) => {
    const place = PLACES[apartmentNumber % 100];
    if (!place) return [];
    const sign = place.turned ? -1 : 1;
    const toFloor = (x: number, z: number): [number, number] => [place.x + sign * x, place.z + sign * z];
    const rooms = layoutData.layoutRooms;
    const width = Math.max(...rooms.map((room) => room.x + room.width));
    const depth = Math.max(...rooms.map((room) => room.z + room.depth));
    const [x, z] = toFloor(width / 2, depth / 2);
    return {
      id: _id,
      number: apartmentNumber,
      status: apartmentStatus,
      center: { x, z },
      radius: Math.hypot(width, depth) / 2,
      outline: cutOutline(toFloor(0, 0), toFloor(width, depth)),
      rooms,
      turned: place.turned,
      toFloor,
    };
  });
}

/** No wall between the living room and the kitchen or the hall, and between two parts of one hall */
const isOpen = (first: RoomType, second: RoomType) =>
  (OPEN_ROOMS.includes(first) && OPEN_ROOMS.includes(second)) ||
  [first, second].sort().join() === "KITCHEN,LIVING_ROOM";

/** Finds the inner walls and the doors of a floor on a grid of one metre. The outer walls are glass. */
export function buildWalls(apartments: PlacedApartment[]): { walls: Wall[]; doors: Wall[] } {
  const cells: string[][] = Array.from({ length: BUILDING_DEPTH }, (_, row) =>
    Array.from({ length: BUILDING_WIDTH }, (_, column) =>
      isCore(column + 0.5 - BUILDING_WIDTH / 2, row + 0.5 - BUILDING_DEPTH / 2) ? CORE : CORRIDOR,
    ),
  );
  apartments.forEach(({ rooms, toFloor }, apartment) =>
    rooms.forEach((room, index) => {
      for (let i = 0; i < room.width; i++) {
        for (let j = 0; j < room.depth; j++) {
          const [x, z] = toFloor(room.x + i + 0.5, room.z + j + 0.5);
          cells[Math.floor(z + BUILDING_DEPTH / 2)][Math.floor(x + BUILDING_WIDTH / 2)] = `${apartment}:${index}`;
        }
      }
    }),
  );

  // Edges between every two neighbouring spaces
  const borders = new Map<string, Edge[]>();
  const addEdge = (first: string, second: string, edge: Edge) => {
    if (first === second) return;
    const key = [first, second].sort().join("|");
    borders.set(key, [...(borders.get(key) ?? []), edge]);
  };
  cells.forEach((row, z) =>
    row.forEach((cell, x) => {
      if (x > 0) addEdge(row[x - 1], cell, { line: x, at: z, alongX: false });
      if (z > 0) addEdge(cells[z - 1][x], cell, { line: z, at: x, alongX: true });
    }),
  );
  const border = (first: string, second: string) => borders.get([first, second].sort().join("|")) ?? [];

  const doors: Edge[] = [];
  const openings = new Set<Edge>();
  apartments.forEach(({ rooms, turned }, apartment) => {
    const id = (index: number) => `${apartment}:${index}`;
    const addDoor = (edges: Edge[]) => {
      const door = edges[Math.floor(turned ? edges.length / 2 : (edges.length - 1) / 2)];
      doors.push(door);
      openings.add(door);
    };
    const halls = rooms.flatMap((room, index) => (room.roomType === "HALL" ? index : []));

    rooms.forEach((room, index) => {
      rooms.slice(index + 1).forEach((other, offset) => {
        if (!isOpen(room.roomType, other.roomType)) return;
        border(id(index), id(index + 1 + offset)).forEach((edge) => openings.add(edge));
      });
      if (room.roomType !== "BEDROOM" && room.roomType !== "BATHROOM") return;
      const hall = halls.find((candidate) => border(id(index), id(candidate)).length);
      if (hall !== undefined) addDoor(border(id(index), id(hall)));
    });
    const entrance = halls.find((hall) => border(id(hall), CORRIDOR).length);
    if (entrance !== undefined) addDoor(border(id(entrance), CORRIDOR));
  });

  const toWall = ({ line, at, alongX }: Edge, length = 1): Wall => {
    const middle = at + length / 2;
    return {
      x: (alongX ? middle : line) - BUILDING_WIDTH / 2,
      z: (alongX ? line : middle) - BUILDING_DEPTH / 2,
      length,
      alongX,
    };
  };

  // Join neighbouring edges on one line into long walls
  const edges = [...borders.values()].flat().filter((edge) => !openings.has(edge));
  edges.sort((a, b) => Number(a.alongX) - Number(b.alongX) || a.line - b.line || a.at - b.at);
  const runs: { edge: Edge; length: number }[] = [];
  for (const edge of edges) {
    const last = runs.at(-1);
    const isNext =
      last && last.edge.alongX === edge.alongX && last.edge.line === edge.line && last.edge.at + last.length === edge.at;
    if (isNext) last.length++;
    else runs.push({ edge, length: 1 });
  }

  return { walls: runs.map(({ edge, length }) => toWall(edge, length)), doors: doors.map((edge) => toWall(edge)) };
}
