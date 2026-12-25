import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector2 } from "three";

/** Points around a rounded rectangle, evenly spaced. x is width, y is depth. */
export function roundedOutline(width: number, depth: number, radius: number, count = 160): Vector2[] {
  const x = width / 2;
  const y = depth / 2;
  const shape = new Shape();
  shape.moveTo(0, y);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, Math.PI * 1.5, Math.PI * 2, false);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.closePath();
  return shape.getSpacedPoints(count).slice(0, count);
}

function extrudeUp(points: Vector2[], height: number) {
  // Shapes lie in the XY plane, so turn them to the ground and flip depth to keep +z at the front
  const shape = new Shape(points.map(({ x, y }) => new Vector2(x, -y)));
  return new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(-Math.PI / 2);
}

export const slabGeometry = (outline: Vector2[], height: number) => extrudeUp(outline, height);

/** A band of the given thickness that follows a part of the outline, from and to go from 0 to 1 */
export function bandGeometry(outline: Vector2[], from: number, to: number, thickness: number, height: number) {
  const count = outline.length;
  const outer: Vector2[] = [];
  const inner: Vector2[] = [];
  for (let index = Math.round(from * count); index <= Math.round(to * count); index++) {
    const point = outline[index % count];
    const before = outline[(index + count - 1) % count];
    const after = outline[(index + 1) % count];
    const normal = new Vector2(before.y - after.y, after.x - before.x).normalize().multiplyScalar(thickness);
    outer.push(point);
    inner.push(point.clone().add(normal));
  }
  return extrudeUp([...outer, ...inner.reverse()], height);
}

/** Vertical wall around the outline. The texture goes once around and once from bottom to top. */
export function wallGeometry(outline: Vector2[], height: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const count = outline.length;
  for (let index = 0; index <= count; index++) {
    const { x, y } = outline[index % count];
    positions.push(x, 0, y, x, height, y);
    uvs.push(index / count, 0, index / count, 1);
    if (index < count) {
      const a = index * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
