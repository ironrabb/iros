import type { Instance } from "@/components/scene/Instances";
import type { PlacedApartment } from "./floorPlan";
import type { LayoutRoom } from "./queries";

const CREAM = "#e6dccb";
const LINEN = "#cfc6b8";
const WOOD = "#8f6d50";
const DARK_WOOD = "#5a4636";
const BLACK = "#1c1c20";
const WHITE = "#f1eee8";
const STONE = "#b9b2a6";

type Size = [width: number, height: number, depth: number];

/** Everything that stands on a floor, grouped by geometry, so each group is one draw call */
export class Furniture {
  boxes: Instance[] = [];
  cushions: Instance[] = [];
  cylinders: Instance[] = [];
  leaves: Instance[] = [];
  sofas: Instance[] = [];
  glows: Instance[] = [];
  /** Lamps also paint a warm spot on the floor */
  lamps: Instance[] = [];

  box(x: number, y: number, z: number, [width, height, depth]: Size, color: string) {
    this.boxes.push({ position: [x, y + height / 2, z], scale: [width, height, depth], color });
  }

  cushion(x: number, y: number, z: number, [width, height, depth]: Size, color: string) {
    this.cushions.push({ position: [x, y + height / 2, z], scale: [width, height, depth], color });
  }

  cylinder(x: number, y: number, z: number, radius: number, height: number, color: string) {
    this.cylinders.push({ position: [x, y + height / 2, z], scale: [radius, height, radius], color });
  }

  glow(x: number, y: number, z: number, size: Size, color = "#ffd9a0") {
    this.glows.push({ position: [x, y, z], scale: size, color });
  }

  lamp(x: number, y: number, z: number, radius = 0.17) {
    this.lamps.push({ position: [x, y, z], scale: [radius, radius, radius] });
  }

  plant(x: number, z: number, size = 1) {
    this.cylinder(x, 0, z, 0.2 * size, 0.4 * size, WHITE);
    for (let index = 0; index < 12; index++) {
      this.leaves.push({
        position: [x, 0.35 * size, z],
        rotation: [0, index * 2.4, 0.25 + (index % 4) * 0.25],
        scale: [size, size * (1.25 - (index % 4) * 0.12), size],
      });
    }
  }
}

function furnishRoom(
  furniture: Furniture,
  room: LayoutRoom,
  rooms: LayoutRoom[],
  { toFloor, turned }: PlacedApartment,
) {
  const { width, depth } = room;
  // Furniture is placed from the corner of the room, z = 0 is the window side
  const at = (x: number, z: number) => toFloor(room.x + x, room.z + z);
  const box = (x: number, y: number, z: number, size: Size, color: string) => {
    const [floorX, floorZ] = at(x, z);
    furniture.box(floorX, y, floorZ, size, color);
  };
  const cushion = (x: number, y: number, z: number, size: Size, color: string) => {
    const [floorX, floorZ] = at(x, z);
    furniture.cushion(floorX, y, floorZ, size, color);
  };
  const cylinder = (x: number, y: number, z: number, radius: number, height: number, color: string) => {
    const [floorX, floorZ] = at(x, z);
    furniture.cylinder(floorX, y, floorZ, radius, height, color);
  };
  const glow = (x: number, y: number, z: number, size: Size, color?: string) => {
    const [floorX, floorZ] = at(x, z);
    furniture.glow(floorX, y, floorZ, size, color);
  };
  const lamp = (x: number, y: number, z: number, radius?: number) => {
    const [floorX, floorZ] = at(x, z);
    furniture.lamp(floorX, y, floorZ, radius);
  };
  const plant = (x: number, z: number, size?: number) => furniture.plant(...at(x, z), size);
  const isLeftOf = (other: LayoutRoom) => other.x === room.x + width;

  if (room.roomType === "LIVING_ROOM") {
    // The TV hangs on a solid wall: next to the bedroom or on the opposite side
    const side = rooms.some((other) => other.roomType === "BEDROOM" && isLeftOf(other)) ? 1 : -1;
    const middle = width / 2;
    const center = depth * 0.45;
    const size = Math.min(1, width / 4.6);
    const wall = side === 1 ? width : 0;

    cylinder(middle, 0, center, 2 * size, 0.03, "#a89a84");
    const [sofaX, sofaZ] = at(middle + side * 0.15, center);
    furniture.sofas.push({
      position: [sofaX, 0, sofaZ],
      rotation: [0, (side === 1) === turned ? 0 : Math.PI, 0],
      scale: [size, 1, size],
    });
    cylinder(middle + side * 0.35, 0.03, center, 0.45, 0.32, DARK_WOOD);
    cylinder(middle + side * 0.35, 0.35, center, 0.55, 0.05, "#6e5a49");
    box(wall - side * 0.27, 0, center, [0.4, 0.42, 2.2], WOOD);
    box(wall - side * 0.12, 0.7, center, [0.07, 0.9, 1.6], BLACK);
    glow(wall - side * 0.165, 1.15, center, [0.02, 0.8, 1.5], "#4a7fb0");
    plant(wall - side * 0.5, 0.5, 1.15);
    const lampX = middle - side * (width / 2 - 0.45);
    cylinder(lampX, 0, depth - 0.6, 0.16, 0.04, BLACK);
    cylinder(lampX, 0, depth - 0.6, 0.025, 1.5, BLACK);
    lamp(lampX, 1.55, depth - 0.6, 0.2);
  }

  if (room.roomType === "BEDROOM") {
    // The headboard stands at the window only in a room whose door is on the other side
    const side = room.z > 0 ? 1 : -1;
    const wall = side === 1 ? width : 0;
    const center = depth * 0.42;
    const bedX = wall - side * 1.15;

    box(bedX - side * 0.5, 0, center, [2, 0.03, 2.5], "#a99a86");
    box(wall - side * 0.12, 0, center, [0.1, 1.05, 2], WOOD);
    box(bedX, 0.08, center, [2.05, 0.22, 1.7], DARK_WOOD);
    cushion(bedX, 0.3, center, [2, 0.24, 1.62], WHITE);
    cushion(bedX - side * 0.4, 0.36, center, [1.25, 0.24, 1.7], LINEN);
    for (const offset of [-0.4, 0.4]) cushion(bedX + side * 0.7, 0.5, center + offset, [0.42, 0.16, 0.66], CREAM);
    for (const offset of [-1.15, 1.15]) {
      box(wall - side * 0.3, 0, center + offset, [0.42, 0.42, 0.42], WOOD);
      cylinder(wall - side * 0.3, 0.42, center + offset, 0.04, 0.16, BLACK);
      lamp(wall - side * 0.3, 0.68, center + offset, 0.13);
    }
    box(width - wall + side * 0.36, 0, depth - 0.95, [0.58, 2, 1.5], WOOD);
  }

  if (room.roomType === "KITCHEN") {
    const wall = depth - 0.37;
    box(width / 2, 0, wall, [width - 0.2, 0.86, 0.6], DARK_WOOD);
    box(width / 2, 0.86, wall, [width - 0.2, 0.05, 0.64], STONE);
    box(width / 2, 1.45, depth - 0.25, [width - 0.2, 0.6, 0.36], WOOD);
    glow(width / 2, 1.43, depth - 0.25, [width - 0.4, 0.03, 0.2]);
    box(width * 0.3, 0.91, wall, [0.55, 0.015, 0.45], BLACK);
    box(width * 0.7, 0.905, wall, [0.5, 0.015, 0.36], "#8f9499");
    if (width > 2) box(width - 0.45, 0, depth - 0.42, [0.7, 1.95, 0.68], "#8b8d92");

    const tableZ = (depth - 0.7) / 2;
    cylinder(width / 2, 0, tableZ, 0.07, 0.7, BLACK);
    cylinder(width / 2, 0.7, tableZ, width > 2 ? 0.6 : 0.42, 0.05, WOOD);
    for (let index = 0; index < (width > 2 ? 4 : 2); index++) {
      const angle = Math.PI / 4 + (index * Math.PI * 2) / (width > 2 ? 4 : 2);
      const distance = width > 2 ? 0.82 : 0.62;
      const [chairX, chairZ] = [width / 2 + Math.cos(angle) * distance, tableZ + Math.sin(angle) * distance];
      cylinder(chairX, 0, chairZ, 0.03, 0.42, BLACK);
      cylinder(chairX, 0.42, chairZ, 0.21, 0.08, CREAM);
    }
    lamp(width / 2, 1.6, tableZ, 0.15);
  }

  if (room.roomType === "BATHROOM") {
    // The bathtub stands at the wall opposite to the door
    const hall = rooms.find(
      (other) =>
        other.roomType === "HALL" &&
        other.x <= room.x + width &&
        room.x <= other.x + other.width &&
        other.z <= room.z + depth &&
        room.z <= other.z + other.depth,
    );
    const side = hall && isLeftOf(hall) ? -1 : 1;
    const wall = side === 1 ? width : 0;
    const length = Math.min(depth - 0.2, 1.7);
    cushion(wall - side * 0.48, 0, 0.1 + length / 2, [0.76, 0.55, length], WHITE);
    cushion(wall - side * 0.48, 0.5, 0.1 + length / 2, [0.56, 0.07, length - 0.2], "#8fc3cf");
    const free = width - wall;
    box(free + side * 0.78, 0, depth - 0.18, [0.36, 0.75, 0.16], WHITE);
    cushion(free + side * 0.78, 0, depth - 0.45, [0.36, 0.42, 0.5], WHITE);
    box(free + side * 0.33, 0, depth - 0.3, [0.46, 0.78, 0.4], WOOD);
    box(free + side * 0.33, 0.78, depth - 0.3, [0.5, 0.08, 0.44], WHITE);
    glow(free + side * 0.33, 1.45, depth - 0.1, [0.5, 0.7, 0.03], "#cfe3e8");
  }
}

export function furnishFloor(apartments: PlacedApartment[]): Furniture {
  const furniture = new Furniture();
  for (const apartment of apartments) {
    for (const room of apartment.rooms) furnishRoom(furniture, room, apartment.rooms, apartment);
  }

  // Two lifts and the stairs in the middle of the building
  for (const x of [1.5, 4.5]) {
    furniture.box(x, 0, -3.4, [2, 2.1, 2.2], "#3a3d47");
    furniture.box(x, 0, -2.26, [1.3, 1.95, 0.06], "#9a9da6");
    furniture.glow(x, 2.02, -2.24, [1.3, 0.04, 0.08]);
  }
  for (let step = 0; step < 11; step++) {
    furniture.box(-1.5, 0, -2.6 - step * 0.45, [2.2, 0.17 * (step + 1), 0.45], STONE);
  }

  // Lobby in front of the lifts
  furniture.cushion(9, 0, -1.2, [2.4, 0.42, 0.8], CREAM);
  furniture.cushion(9, 0.3, -1.55, [2.4, 0.5, 0.25], CREAM);
  furniture.cylinder(9, 0, 0.1, 0.4, 0.35, DARK_WOOD);
  furniture.plant(11.2, -1.9, 1.2);
  furniture.plant(11.2, 1.2, 1.2);
  furniture.plant(-11.3, -1, 1.1);

  // Balconies next to the living rooms and the bedrooms
  for (const x of [-3.4, -1.8, 8.2, 9.8]) {
    furniture.cushion(x, 0, 9.75, [0.7, 0.36, 0.7], LINEN);
    furniture.cushion(x, 0.25, 9.5, [0.7, 0.5, 0.18], LINEN);
  }
  for (const x of [-9.4, -6, 0.6, 5.2]) furniture.plant(x, 9.8, 0.95);
  for (const z of [-5, 0, 4.5]) {
    furniture.plant(12.75, z, 0.95);
    furniture.plant(-12.75, z, 0.95);
  }
  return furniture;
}
