import { STATUS_COLORS, STATUS_LABELS } from "@/libs/apartments";
import type { ApartmentStatus } from "@/libs/queries";

export default function Status({ status }: { status: ApartmentStatus }) {
  return (
    <span className="status" style={{ color: STATUS_COLORS[status] }}>
      {STATUS_LABELS[status]}
    </span>
  );
}
