import { STATUS_COLORS, STATUS_LABELS } from "@/libs/apartments";
import type { ApartmentStatus } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";

export default function Status({ status }: { status: ApartmentStatus }) {
  const { t } = useLanguage();
  return (
    <span className="status" style={{ color: STATUS_COLORS[status] }}>
      {t(STATUS_LABELS[status])}
    </span>
  );
}
