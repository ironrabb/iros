"use client";

import { useQuery } from "@apollo/client/react";
import { GET_APARTMENTS } from "@/libs/queries";

export default function ApartmentSummary() {
  const { data, error } = useQuery(GET_APARTMENTS);

  if (error) return <p role="alert">Cannot reach the server. Please try again later.</p>;
  if (!data) return <p>Loading...</p>;

  const apartments = data.getApartments.list;
  const available = apartments.filter((apartment) => apartment.apartmentStatus === "AVAILABLE").length;

  return (
    <p>
      {apartments.length} apartments, <strong>{available} available</strong>
    </p>
  );
}
