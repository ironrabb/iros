import type { ApartmentStatus } from "./queries";

export const STATUS_LABELS: Record<ApartmentStatus, string> = {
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

const shortPrice = new Intl.NumberFormat("en", { style: "currency", currency: "KRW", notation: "compact" });

/** For example ₩317M */
export const formatShortPrice = (won: number) => shortPrice.format(won);

export const formatBedrooms = (count: number) =>
  count === 0 ? "Studio" : count === 1 ? "1 bedroom" : `${count} bedrooms`;
