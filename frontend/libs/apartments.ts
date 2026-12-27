import type { Language, Text, Translate } from "./language";

import type { ApartmentStatus } from "./queries";

export const STATUS_LABELS: Record<ApartmentStatus, Text> = {
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

export const STATUS_COLORS: Record<ApartmentStatus, string> = {
  AVAILABLE: "#5fe39a",
  RESERVED: "#ffc85c",
  SOLD: "#9aa0d8",
};

const price = new Intl.NumberFormat("en", { style: "currency", currency: "KRW" });

export const formatPrice = (won: number) => price.format(won);

/** For example ₩317M, in Korean ₩3.2억 */
export const formatShortPrice = (won: number, language: Language) =>
  new Intl.NumberFormat(language, { style: "currency", currency: "KRW", notation: "compact" }).format(won);

export const formatBedrooms = (count: number, t: Translate) =>
  count === 0 ? t("Studio") : count === 1 ? t("1 bedroom") : t("{count} bedrooms", { count });
