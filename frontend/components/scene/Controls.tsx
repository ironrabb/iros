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

interface Flight {
  time: number;
  fromPosition: Vector3;
  toPosition: Vector3;
  fromTarget: Vector3;
  toTarget: Vector3;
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
  /** 0 outside, 1 when the picture is fully moved aside for the floor panel */
  const shiftRef = useRef(0);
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
      const freeWidth = size.width > PANEL_BELOW ? size.width - PANEL_WIDTH : size.width;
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
    };
  }, [get, floor, apartment, isPortrait]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    // The panel can be folded only where it lies at the bottom
    const isPanelOpen = floor !== null && !(isPanelFolded && state.size.width <= PANEL_BELOW);
    const flight = flightRef.current;
    if (flight) {
      flight.time += Math.min(delta, 0.05);
      const progress = MathUtils.smootherstep(flight.time, 0, FLIGHT_SECONDS);
      state.camera.position.lerpVectors(flight.fromPosition, flight.toPosition, progress);
      controls.target.lerpVectors(flight.fromTarget, flight.toTarget, progress);
      state.camera.lookAt(controls.target);
      shiftRef.current = isPanelOpen ? Math.max(shiftRef.current, progress) : Math.min(shiftRef.current, 1 - progress);
      if (progress < 1) return shiftCamera(state.camera as PerspectiveCamera, state.size, shiftRef.current);
      flightRef.current = null;
      controls.enabled = true;
    }
    shiftRef.current = MathUtils.damp(shiftRef.current, isPanelOpen ? 1 : 0, 8, delta);
    shiftCamera(state.camera as PerspectiveCamera, state.size, shiftRef.current);
    controls.update();
  });

  return null;
}

/** Moves the picture aside, so the floor panel does not cover the rooms */
function shiftCamera(camera: PerspectiveCamera, { width, height }: { width: number; height: number }, amount: number) {
  const x = width > PANEL_BELOW ? (PANEL_WIDTH / 2) * amount : 0;
  const y = width > PANEL_BELOW ? 0 : ((height * PANEL_HEIGHT) / 2) * amount;
  const { view } = camera;
  if (view && view.offsetX === x && view.offsetY === y && view.fullWidth === width && view.fullHeight === height)
    return;
  camera.setViewOffset(width, height, x, y, width, height);
}
