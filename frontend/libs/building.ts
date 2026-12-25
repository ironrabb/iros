// Sizes in metres, shared by every scene
export const FLOORS = 20;
export const FLOOR_HEIGHT = 3;
export const LOBBY_HEIGHT = 9;
export const BUILDING_WIDTH = 24;
export const BUILDING_DEPTH = 18;
/** Top of the floor inside the rooms, measured from the bottom of the storey */
export const ROOM_FLOOR = 0.37;
/** Height at which the walls are cut when a floor is opened */
export const WALL_CUT = 2.2;
/** Height of the rooms during a walk */
export const CEILING = 2.6;
export const BALCONY_DEPTH = 2.2;
export const BUILDING_HEIGHT = LOBBY_HEIGHT + FLOORS * FLOOR_HEIGHT;

/** Height of the bottom of a floor, floors are counted from 1 */
export const floorY = (floor: number) => LOBBY_HEIGHT + (floor - 1) * FLOOR_HEIGHT;

/** Floor at the given height, the closest one if the height is outside the floors */
export const floorAt = (y: number) =>
  Math.min(Math.max(Math.floor((y - LOBBY_HEIGHT) / FLOOR_HEIGHT) + 1, 1), FLOORS);

/** Balconies of every floor are shifted a little, which gives the building its wavy shape */
export const balconyPosition = (floor: number): [number, number, number] => [
  Math.sin((floor - 1) * 1.9) * 0.9,
  floorY(floor),
  Math.cos((floor - 1) * 2.3) * 0.7,
];

/** Repeatable "random" number from 0 to 1, so the city looks the same on every visit */
export const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
