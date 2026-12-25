import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/** Turns and zooms the camera around the building. It starts further away on narrow screens to fit below the header. */
export default function Controls() {
  const get = useThree((state) => state.get);
  const isPortrait = useThree((state) => state.size.width < state.size.height);
  const ref = useRef<OrbitControls>(null);

  useLayoutEffect(() => {
    const { camera, gl } = get();
    const distance = isPortrait ? 1.2 : 1;
    camera.position.set(50 * distance, 15, 92 * distance);

    const controls = new OrbitControls(camera, gl.domElement);
    controls.target.set(0, isPortrait ? 38 : 35, 0);
    controls.enablePan = false;
    controls.enableDamping = true;
    // Keep the camera above the ground, outside the building and inside the ring of city buildings
    controls.minPolarAngle = 0.9;
    controls.maxPolarAngle = 1.78;
    controls.minDistance = 50;
    controls.maxDistance = 130;
    controls.update();
    ref.current = controls;
    return () => controls.dispose();
  }, [get, isPortrait]);

  useFrame(() => ref.current?.update());

  return null;
}
