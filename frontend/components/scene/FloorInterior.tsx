import { useQuery } from "@apollo/client/react";
import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Object3D,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  type Vector2,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  BUILDING_DEPTH,
  BUILDING_WIDTH,
  floorY,
  noise,
  ROOM_FLOOR,
  WALL_CUT,
} from "@/libs/building";
import { buildWalls, isCore, type PlacedApartment, placeApartments } from "@/libs/floorPlan";
import { type Furniture, furnishFloor } from "@/libs/furniture";
import { bandGeometry, roundedOutline, wallGeometry } from "@/libs/geometry";
import { GET_FLOOR_ROOMS } from "@/libs/queries";
import { paintTexture } from "@/libs/textures";
import Instances, { type Instance } from "./Instances";

const WALL = 0.16;
const PIXELS = 64;

const outline = roundedOutline(BUILDING_WIDTH, BUILDING_DEPTH, 3);
const glassGeometry = wallGeometry(outline, WALL_CUT);
const frameGeometry = bandGeometry(outline, 0, 0.9999, 0.14, 0.1);
const floorGeometry = new ShapeGeometry(new Shape(outline as Vector2[])).rotateX(-Math.PI / 2);
const cushionGeometry = new RoundedBoxGeometry(1, 1, 1, 3, 0.16);
const leafGeometry = new SphereGeometry(1, 8, 6).scale(0.13, 0.42, 0.03).translate(0, 0.42, 0);

/** Part of a ring that is open to the left */
function arcGeometry(inner: number, outer: number, height: number): BufferGeometry {
  const angle = 1.35;
  const shape = new Shape();
  shape.absarc(0, 0, outer, -angle, angle, false);
  shape.absarc(0, 0, inner, angle, -angle, true);
  return new ExtrudeGeometry(shape, {
    depth: height - 0.16,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    bevelSegments: 3,
    curveSegments: 24,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, 0.08, 0);
}
const sofaSeat = arcGeometry(1.05, 1.85, 0.42);
const sofaBack = arcGeometry(1.72, 1.9, 0.78);

const posts: Instance[] = outline
  .filter((_, index) => index % 4 === 0)
  .map(({ x, y }) => ({ position: [x, WALL_CUT / 2, y], scale: [0.09, WALL_CUT, 0.09] }));

const lightTarget = new Object3D();

function paintFloor(apartments: PlacedApartment[], { lamps }: Furniture) {
  return paintTexture(BUILDING_WIDTH * PIXELS, BUILDING_DEPTH * PIXELS, (context) => {
    context.scale(PIXELS, PIXELS);
    context.translate(BUILDING_WIDTH / 2, BUILDING_DEPTH / 2);

    const tiles = (x: number, z: number, width: number, depth: number, size: number, color: string) => {
      context.fillStyle = color;
      context.fillRect(x, z, width, depth);
      context.fillStyle = "rgba(0, 0, 0, 0.16)";
      for (let line = x; line < x + width; line += size) context.fillRect(line, z, 0.025, depth);
      for (let line = z; line < z + depth; line += size) context.fillRect(x, line, width, 0.025);
    };
    const planks = (x: number, z: number, width: number, depth: number) => {
      const plank = 0.25;
      for (let row = 0; row * plank < depth; row++) {
        for (let start = -noise(row + z * 7) * 1.6, index = 0; start < width; start += 1.6, index++) {
          const left = Math.max(start, 0);
          const right = Math.min(start + 1.6, width);
          const light = 44 + noise(row * 13 + index * 5 + x) * 9;
          context.fillStyle = `hsl(30 30% ${light}%)`;
          context.fillRect(x + left, z + row * plank, right - left - 0.015, plank - 0.015);
        }
      }
    };

    context.fillStyle = "#4b2f1c";
    context.fillRect(-BUILDING_WIDTH / 2, -BUILDING_DEPTH / 2, BUILDING_WIDTH, BUILDING_DEPTH);
    tiles(-BUILDING_WIDTH / 2, -BUILDING_DEPTH / 2, BUILDING_WIDTH, BUILDING_DEPTH, 1, "#a39b90");
    context.fillStyle = "#4a4c55";
    for (let x = -3; x < 6; x++) for (let z = -9; z < -2; z++) if (isCore(x + 0.5, z)) context.fillRect(x, z, 1, 1);

    for (const { rooms, toFloor } of apartments) {
      for (const { roomType, x, z, width, depth } of rooms) {
        const [x1, z1] = toFloor(x, z);
        const [x2, z2] = toFloor(x + width, z + depth);
        const [left, top] = [Math.min(x1, x2), Math.min(z1, z2)];
        context.fillStyle = "#4b2f1c";
        context.fillRect(left, top, width, depth);
        if (roomType === "BATHROOM") tiles(left, top, width, depth, 0.5, "#c4cdd0");
        else planks(left, top, width, depth);
      }
    }

    for (const { position } of lamps) {
      const [x, , z] = position;
      const glow = context.createRadialGradient(x, z, 0, x, z, 2.2);
      glow.addColorStop(0, "rgba(255, 196, 120, 0.55)");
      glow.addColorStop(1, "rgba(255, 196, 120, 0)");
      context.fillStyle = glow;
      context.fillRect(x - 2.2, z - 2.2, 4.4, 4.4);
    }
  });
}

/** Rooms and furniture of one floor, seen from above without the ceiling */
export default function FloorInterior({ floor }: { floor: number }) {
  const { data } = useQuery(GET_FLOOR_ROOMS, { variables: { floor } });
  const list = data?.getApartments.list;

  const plan = useMemo(() => {
    if (!list) return null;
    const apartments = placeApartments(list);
    const furniture = furnishFloor(apartments);
    const { walls, doors } = buildWalls(apartments);
    const wallItems = (y: number, height: number, extra: number): Instance[] =>
      walls.map(({ x, z, length, alongX }) => ({
        position: [x, y + height / 2, z],
        scale: alongX ? [length + WALL + extra, height, WALL + extra] : [WALL + extra, height, length + WALL + extra],
      }));
    return {
      furniture,
      walls: wallItems(0, WALL_CUT - 0.04, 0),
      caps: wallItems(WALL_CUT - 0.04, 0.05, 0.01),
      // Every door stands open at a right angle to its wall
      doors: doors.map(({ x, z, alongX }): Instance => ({
        position: alongX ? [x - 0.45, 1, z + 0.45] : [x + 0.45, 1, z - 0.45],
        scale: alongX ? [0.05, 2, 0.85] : [0.85, 2, 0.05],
      })),
      texture: paintFloor(apartments, furniture),
    };
  }, [list]);

  useEffect(() => () => plan?.texture.dispose(), [plan]);

  return (
    <group position={[0, floorY(floor) + ROOM_FLOOR, 0]}>
      <primitive object={lightTarget} />
      {plan && (
        <>
          <directionalLight
            key={floor}
            position={[-9, 26, 12]}
            target={lightTarget}
            intensity={1.8}
            color="#fff0dc"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-15}
            shadow-camera-right={15}
            shadow-camera-top={15}
            shadow-camera-bottom={-15}
            shadow-camera-far={50}
            shadow-normalBias={0.03}
            shadow-radius={4}
            // Nothing moves here, so the shadows are drawn only once
            shadow-autoUpdate={false}
            shadow-needsUpdate
          />
          <mesh geometry={floorGeometry} receiveShadow>
            <meshLambertMaterial
              map={plan.texture}
              map-repeat={[1 / BUILDING_WIDTH, 1 / BUILDING_DEPTH]}
              map-offset={[0.5, 0.5]}
            />
          </mesh>
          <Instances items={plan.walls} shadows>
            <boxGeometry />
            <meshLambertMaterial color="#e4ddd0" />
          </Instances>
          <Instances items={plan.caps}>
            <boxGeometry />
            <meshBasicMaterial color="#2c2f3a" />
          </Instances>
          <Instances items={plan.doors} shadows>
            <boxGeometry />
            <meshLambertMaterial color="#6b4a34" />
          </Instances>

          <Instances items={plan.furniture.boxes} shadows>
            <boxGeometry />
            <meshLambertMaterial />
          </Instances>
          <Instances items={plan.furniture.cushions} shadows>
            <primitive object={cushionGeometry} attach="geometry" />
            <meshLambertMaterial />
          </Instances>
          <Instances items={plan.furniture.cylinders} shadows>
            <cylinderGeometry args={[1, 1, 1, 32]} />
            <meshLambertMaterial />
          </Instances>
          <Instances items={plan.furniture.leaves} shadows>
            <primitive object={leafGeometry} attach="geometry" />
            <meshLambertMaterial color="#5f8a4c" side={DoubleSide} />
          </Instances>
          {[sofaSeat, sofaBack].map((geometry) => (
            <Instances key={geometry.uuid} items={plan.furniture.sofas} shadows>
              <primitive object={geometry} attach="geometry" />
              <meshLambertMaterial color="#e6dccb" />
            </Instances>
          ))}
          <Instances items={plan.furniture.glows}>
            <boxGeometry />
            <meshBasicMaterial toneMapped={false} />
          </Instances>
          <Instances items={plan.furniture.lamps}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial color="#ffe6bd" toneMapped={false} />
          </Instances>
        </>
      )}

      {/* Windows from floor to ceiling */}
      <mesh geometry={glassGeometry}>
        <meshBasicMaterial color="#9fc6e8" transparent opacity={0.13} side={DoubleSide} depthWrite={false} />
      </mesh>
      <Instances items={posts}>
        <boxGeometry />
        <meshLambertMaterial color="#23252e" />
      </Instances>
      {[0, WALL_CUT - 0.1].map((y) => (
        <mesh key={y} geometry={frameGeometry} position={[0, y, 0]}>
          <meshLambertMaterial color="#23252e" />
        </mesh>
      ))}
    </group>
  );
}
