import { useLayoutEffect, useRef } from "react";
import { Color, type InstancedMesh, Object3D } from "three";

export interface Instance {
  position: [number, number, number];
  scale?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}

interface InstancesProps {
  items: Instance[];
  /** Cast and receive shadows */
  shadows?: boolean;
  children: React.ReactNode;
}

/** Draws many copies of one geometry in a single draw call. Children are the geometry and the material. */
export default function Instances({ items, shadows, children }: InstancesProps) {
  const ref = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const color = new Color();
    items.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
      dummy.scale.set(...(item.scale ?? [1, 1, 1]));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      if (item.color) mesh.setColorAt(index, color.set(item.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shadows} receiveShadow={shadows}>
      {children}
    </instancedMesh>
  );
}
