"use client";

import { useQuery } from "@apollo/client/react";
import { GET_APARTMENTS } from "@/libs/queries";

export default function ApartmentSummary() {
  const { data, error } = useQuery(GET_APARTMENTS);

  if (error) return <p role="alert">Server bilan aloqa yo‘q. Keyinroq urinib ko‘ring.</p>;
  if (!data) return <p>Yuklanmoqda...</p>;

  const apartments = data.getApartments.list;
  const available = apartments.filter((apartment) => apartment.apartmentStatus === "AVAILABLE").length;

  return (
    <p>
      {apartments.length} ta kvartira, <strong>{available} tasi bo‘sh</strong>
    </p>
  );
}
