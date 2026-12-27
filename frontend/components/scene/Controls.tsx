import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MathUtils, type PerspectiveCamera, Spherical, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { floorY } from "@/libs/building";
import type { PlacedApartment } from "@/libs/floorPlan";

const FLIGHT_SECONDS = 1.3;
/** The same width as in globals.css: below it the floor panel lies at the bottom, above it at the right */
const PANEL_BELOW = 700;
const PANEL_WIDTH = 360;
const PANEL_HEIGHT = 0.48;
/** The same as in globals.css: a sidebar at the left and cards around the building */
const WIDE = { width: 1100, height: 600 };
const SIDEBAR_WIDTH = 220;

/** Part of the picture that is shown, in parts of the screen size. A scale above 1 makes the building smaller. */
interface View {
  x: number;
  y: number;
  scale: number;
}

const isWide = ({ width, height }: { width: number; height: number }) => width >= WIDE.width && height >= WIDE.height;

/** View with the middle of the picture at the given place of the screen */
const place = (x: number, y: number, scale: number): View => ({ x: 0.5 - x * scale, y: 0.5 - y * scale, scale });

/** Leaves the building or the rooms in the part of the screen without cards and panels */
function findView(isFloorOpen: boolean, isPanelFolded: boolean, size: { width: number; height: number }): View {
  if (!isFloorOpen) {
    if (isWide(size)) return place(0.6, 0.45, 1.16);
    return size.width < size.height ? place(0.5, 0.41, 1.22) : place(0.6, 0.5, 1);
  }
  if (size.width <= PANEL_BELOW) return { x: 0, y: isPanelFolded ? 0 : PANEL_HEIGHT / 2, scale: 1 };
  return { x: (PANEL_WIDTH - (isWide(size) ? SIDEBAR_WIDTH : 0)) / 2 / size.width, y: 0, scale: 1 };
}

interface Flight {
  time: number;
  fromPosition: Vector3;
  toPosition: Vector3;
  fromTarget: Vector3;
  toTarget: Vector3;
  fromView: View;
}

interface ControlsProps {
  floor: number | null;
  apartment: PlacedApartment | null;
  isPanelFolded: boolean;
}

/** Turns and zooms the camera around the building, above an open floor or above one apartment */
export default function Controls({ floor, apartment, isPanelFolded }: ControlsProps) {
  const get = useThree((state) => state.get);
  const size = useThree((state) => state.size);
  const isPortrait = size.width < size.height;
  const controlsRef = useRef<OrbitControls>(null);
  const flightRef = useRef<Flight>(null);
  const viewRef = useRef<View>({ x: 0, y: 0, scale: 1 });
  const isAfterWalk = useRef(floor !== null);

  useLayoutEffect(() => {
    const { camera, gl } = get();
    const controls = new OrbitControls(camera, gl.domElement);
    // After a walk the flight starts from the eyes of the visitor
    if (isAfterWalk.current) camera.getWorldDirection(controls.target).add(camera.position);
    else controls.target.set(0, 35, 0);
    controls.enableDamping = true;
    controlsRef.current = controls;
    return () => {
      controlsRef.current = null;
      controls.dispose();
    };
  }, [get]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const { camera, size } = get();
    const direction = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const target = new Vector3();
    let distance: number;

    if (floor) {
      const freeWidth =
        size.width > PANEL_BELOW ? size.width - PANEL_WIDTH - (isWide(size) ? SIDEBAR_WIDTH : 0) : size.width;
      const aspect = Math.min(freeWidth / size.height, 1);
      distance = (apartment?.radius ?? 15) / (Math.tan(MathUtils.degToRad(22.5)) * aspect);
      target.set(apartment?.center.x ?? 0, floorY(floor), apartment?.center.z ?? 0);
      direction.set(distance, apartment ? 0.65 : 0.82, direction.theta);
    } else {
      // Further away on narrow screens to fit below the header
      distance = isPortrait ? 125.6 : 104.7;
      target.set(0, isPortrait ? 41 : 35, 0);
      direction.set(distance, isPortrait ? 1.755 : 1.763, direction.theta);
    }

    // Keep the camera above the ground, outside the building and inside the ring of city buildings
    controls.minPolarAngle = floor ? 0.1 : 0.9;
    controls.maxPolarAngle = floor ? 1.3 : 1.78;
    controls.minDistance = floor ? 6 : 50;
    controls.maxDistance = floor ? Math.min(Math.max(distance, 40) * 1.4, 130) : 130;
    // Inside, zooming goes to the room under the pointer
    controls.zoomToCursor = Boolean(floor);
    controls.enablePan = Boolean(floor);
    controls.maxTargetRadius = floor ? 13 : Infinity;
    controls.cursor.set(0, target.y, 0);
    controls.enabled = false;

    const skipFlight = matchMedia("(prefers-reduced-motion: reduce)").matches;
    flightRef.current = {
      time: skipFlight ? FLIGHT_SECONDS : 0,
      fromPosition: camera.position.clone(),
      toPosition: new Vector3().setFromSpherical(direction).add(target),
      fromTarget: controls.target.clone(),
      toTarget: target,
      fromView: viewRef.current,
    };
  }, [get, floor, apartment, isPortrait]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const camera = state.camera as PerspectiveCamera;
    const view = findView(floor !== null, isPanelFolded, state.size);
    const flight = flightRef.current;
    if (flight) {
      flight.time += Math.min(delta, 0.05);
      const progress = MathUtils.smootherstep(flight.time, 0, FLIGHT_SECONDS);
      camera.position.lerpVectors(flight.fromPosition, flight.toPosition, progress);
      controls.target.lerpVectors(flight.fromTarget, flight.toTarget, progress);
      camera.lookAt(controls.target);
      viewRef.current = mixViews(flight.fromView, view, progress);
      if (progress < 1) return showView(camera, state.size, viewRef.current);
      flightRef.current = null;
      controls.enabled = true;
    }
    viewRef.current = mixViews(viewRef.current, view, 1 - Math.exp(-8 * delta));
    showView(camera, state.size, viewRef.current);
    controls.update();
  });

  return null;
}

const mixViews = (from: View, to: View, part: number): View => ({
  x: MathUtils.lerp(from.x, to.x, part),
  y: MathUtils.lerp(from.y, to.y, part),
  scale: MathUtils.lerp(from.scale, to.scale, part),
});

function showView(camera: PerspectiveCamera, { width, height }: { width: number; height: number }, view: View) {
  camera.setViewOffset(width, height, view.x * width, view.y * height, width * view.scale, height * view.scale);
}
