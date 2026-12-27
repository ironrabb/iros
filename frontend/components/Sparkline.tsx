import { useLanguage } from "@/libs/useLanguage";

/** Small chart of one number for every floor, from the first floor to the last */
export default function Sparkline({ values }: { values: number[] }) {
  const { t } = useLanguage();
  const lowest = Math.min(...values);
  const range = Math.max(...values) - lowest || 1;
  const points = values.map((value, index) => [
    (index / (values.length - 1)) * 100,
    28 - ((value - lowest) / range) * 22,
  ]);
  // A curve through the middle of every two points has no corners
  const line = points
    .slice(1)
    .map(([x, y], index) => `Q${points[index]} ${(points[index][0] + x) / 2} ${(points[index][1] + y) / 2}`)
    .join("");
  const path = `M${points[0]}${line}L${points.at(-1)}`;

  return (
    <svg className="sparkline" viewBox="0 0 100 30" preserveAspectRatio="none">
      <title>{t("Floors 1 to {count}", { count: values.length })}</title>
      <path d={`${path}V30H0Z`} />
      <path d={path} />
    </svg>
  );
}
