"use client";

import { useQuery } from "@apollo/client/react";
import { GET_APARTMENTS } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";

export default function ApartmentSummary() {
  const { t } = useLanguage();
  const { data, error } = useQuery(GET_APARTMENTS);

  if (error) return <p role="alert">{t("Cannot reach the server. Please try again later.")}</p>;
  if (!data) return <p>{t("Loading...")}</p>;

  const apartments = data.getApartments.list;
  const available = apartments.filter((apartment) => apartment.apartmentStatus === "AVAILABLE").length;

  return (
    <p>
      {t("{count} apartments", { count: apartments.length })},{" "}
      <strong>{t("{count} available", { count: available })}</strong>
    </p>
  );
}
