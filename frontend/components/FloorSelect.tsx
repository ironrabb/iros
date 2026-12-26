import { FLOORS } from "@/libs/building";

const floors = Array.from({ length: FLOORS }, (_, index) => FLOORS - index);

interface FloorSelectProps {
  floor: number | null;
  onChange: (floor: number | null) => void;
}

export default function FloorSelect({ floor, onChange }: FloorSelectProps) {
  return (
    <select
      aria-label="Choose a floor"
      // Chrome on iPhone adds its own attribute before React starts, which is harmless
      suppressHydrationWarning
      value={floor ?? ""}
      onChange={(event) => onChange(Number(event.target.value) || null)}
    >
      <option value="">Choose a floor</option>
      {floors.map((number) => (
        <option key={number} value={number}>
          Floor {number}
        </option>
      ))}
    </select>
  );
}
