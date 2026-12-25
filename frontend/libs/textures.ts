import { CanvasTexture, SRGBColorSpace } from "three";

export function paintTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Fills a rectangle with colors that change from top to bottom */
export function fillGradient(
  context: CanvasRenderingContext2D,
  [x, y, width, height]: [number, number, number, number],
  colors: string[],
) {
  const gradient = context.createLinearGradient(0, y, 0, y + height);
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
  context.fillStyle = gradient;
  context.fillRect(x, y, width, height);
}
