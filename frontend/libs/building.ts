// Sizes in metres, shared by every scene
export const FLOORS = 20;
export const FLOOR_HEIGHT = 3;
export const LOBBY_HEIGHT = 9;
export const BUILDING_WIDTH = 24;
export const BUILDING_DEPTH = 18;
export const BUILDING_HEIGHT = LOBBY_HEIGHT + FLOORS * FLOOR_HEIGHT;

/** Height of the bottom of a floor, floors are counted from 1 */
export const floorY = (floor: number) => LOBBY_HEIGHT + (floor - 1) * FLOOR_HEIGHT;

/** Repeatable "random" number from 0 to 1, so the city looks the same on every visit */
export const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
