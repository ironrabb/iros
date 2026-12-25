import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { MathUtils, PerspectiveCamera } from "three";
import { floorY, ROOM_FLOOR } from "@/libs/building";
import type { PlacedApartment } from "@/libs/floorPlan";
import { findObstacles, findStart, isFree } from "@/libs/walk";

const EYE_HEIGHT = 1.6;
const SPEED = 2.4;
const MOUSE_SPEED = 0.0025;
const DRAG_SPEED = 0.004;
const TURN_SPEED = 1.8;

const KEYS: Record<string, [side: number, forward: number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};
const TURN_KEYS: Record<string, number> = { ArrowLeft: 1, ArrowRight: -1 };

/** Direction of the joystick, both values go from -1 to 1 */
export interface Move {
  side: number;
  forward: number;
}

interface WalkerProps {
  floor: number;
  apartment: PlacedApartment;
  apartments: PlacedApartment[];
  joystickRef: RefObject<Move>;
}

/** Camera at eye level that walks with the keys or the joystick and looks around with the mouse or a finger */
export default function Walker({ floor, apartment, apartments, joystickRef }: WalkerProps) {
  const get = useThree((state) => state.get);
  const isPortrait = useThree((state) => state.size.width < state.size.height);
  const obstacles = useMemo(() => findObstacles(apartment, apartments), [apartment, apartments]);
  const start = useMemo(() => findStart(apartment, apartments), [apartment, apartments]);
  const viewRef = useRef({ ...start, pitch: -0.08 });
  const keysRef = useRef(new Set<string>());

  useEffect(() => {
    const { camera } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    const { fov, near } = camera;
    camera.clearViewOffset();
    camera.fov = isPortrait ? 80 : 65;
    camera.near = 0.05;
    camera.updateProjectionMatrix();
    return () => {
      camera.fov = fov;
      camera.near = near;
      camera.updateProjectionMatrix();
    };
  }, [get, isPortrait]);

  useEffect(() => {
    const canvas = get().gl.domElement;
    const keys = keysRef.current;
    let pointer: { id: number; x: number; y: number } | null = null;

    const press = (event: KeyboardEvent) => {
      if (!(event.code in KEYS || event.code in TURN_KEYS) || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      keys.add(event.code);
    };
    const release = (event: KeyboardEvent) => keys.delete(event.code);
    // The browser does not report a key that is released in another window
    const releaseAll = () => keys.clear();

    const isLocked = () => document.pointerLockElement === canvas;
    // Hides the cursor, so the mouse turns the view without a pressed button
    const lock = async () => {
      try {
        await canvas.requestPointerLock();
      } catch {
        // The browser can refuse, for example right after Escape. Dragging still works then.
      }
    };
    const turn = (x: number, y: number, speed: number) => {
      const view = viewRef.current;
      view.yaw -= x * speed;
      view.pitch = MathUtils.clamp(view.pitch - y * speed, -1.2, 1.2);
    };

    const grab = (event: PointerEvent) => {
      if (pointer || isLocked()) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      if (event.pointerType === "mouse") lock();
    };
    const look = (event: PointerEvent) => {
      if (isLocked()) return turn(event.movementX, event.movementY, MOUSE_SPEED);
      if (pointer?.id !== event.pointerId) return;
      turn(event.clientX - pointer.x, event.clientY - pointer.y, DRAG_SPEED);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const drop = (event: PointerEvent) => {
      if (pointer?.id === event.pointerId) pointer = null;
    };

    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", releaseAll);
    canvas.addEventListener("pointerdown", grab);
    canvas.addEventListener("pointermove", look);
    canvas.addEventListener("pointerup", drop);
    canvas.addEventListener("pointercancel", drop);
    canvas.style.touchAction = "none";
    if (window.matchMedia("(hover: hover)").matches) lock();
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", releaseAll);
      canvas.removeEventListener("pointerdown", grab);
      canvas.removeEventListener("pointermove", look);
      canvas.removeEventListener("pointerup", drop);
      canvas.removeEventListener("pointercancel", drop);
      keys.clear();
      if (isLocked()) document.exitPointerLock();
    };
  }, [get]);

  useFrame(({ camera }, delta) => {
    const view = viewRef.current;
    let { side, forward } = joystickRef.current;
    for (const key of keysRef.current) {
      if (key in TURN_KEYS) {
        view.yaw += TURN_KEYS[key] * TURN_SPEED * Math.min(delta, 0.05);
        continue;
      }
      side += KEYS[key][0];
      forward += KEYS[key][1];
    }
    const length = Math.hypot(side, forward);
    if (length > 0) {
      // A slow frame must not carry the visitor through a wall
      const step = (SPEED * Math.min(delta, 0.05)) / Math.max(length, 1);
      const [sin, cos] = [Math.sin(view.yaw), Math.cos(view.yaw)];
      const x = view.x + (side * cos - forward * sin) * step;
      const z = view.z - (side * sin + forward * cos) * step;
      // Each direction separately, so the visitor slides along a wall
      if (isFree(x, view.z, obstacles)) view.x = x;
      if (isFree(view.x, z, obstacles)) view.z = z;
    }
    camera.position.set(view.x, floorY(floor) + ROOM_FLOOR + EYE_HEIGHT, view.z);
    camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
  });

  return null;
}
