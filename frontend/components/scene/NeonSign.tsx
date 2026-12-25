import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

interface Props {
  text: string;
  color: string;
  width: number;
  position: [number, number, number];
}

export default function NeonSign({ text, color, width, position }: Props) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 384;
    const context = canvas.getContext("2d")!;
    context.font = "bold 240px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.letterSpacing = "24px";
    context.shadowColor = color;
    context.fillStyle = color;
    for (const blur of [70, 35]) {
      context.shadowBlur = blur;
      context.fillText(text, 524, 200);
    }
    context.shadowBlur = 10;
    context.fillStyle = "#fff4f6";
    context.fillText(text, 524, 200);

    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [text, color]);

  return (
    <mesh position={position}>
      <planeGeometry args={[width, width * 0.375]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
}
