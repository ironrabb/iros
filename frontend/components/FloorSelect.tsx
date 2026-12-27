import { FLOORS } from "@/libs/building";
import { useLanguage } from "@/libs/useLanguage";

const floors = Array.from({ length: FLOORS }, (_, index) => FLOORS - index);

interface FloorSelectProps {
  floor: number | null;
  onChange: (floor: number | null) => void;
}

export default function FloorSelect({ floor, onChange }: FloorSelectProps) {
  const { t } = useLanguage();
  return (
    <select
      name="floor"
      aria-label={t("Choose a floor")}
      // Chrome on iPhone adds its own attribute before React starts, which is harmless
      suppressHydrationWarning
      value={floor ?? ""}
      onChange={(event) => onChange(Number(event.target.value) || null)}
    >
      <option value="">{t("Choose a floor")}</option>
      {floors.map((number) => (
        <option key={number} value={number}>
          {t("Floor {floor}", { floor: number })}
        </option>
      ))}
    </select>
  );
}
