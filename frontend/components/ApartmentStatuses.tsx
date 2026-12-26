"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { STATUS_COLORS, STATUS_LABELS } from "@/libs/apartments";
import { type Apartment, type ApartmentStatus, GET_APARTMENTS, UPDATE_APARTMENT } from "@/libs/queries";
import FloorSelect from "./FloorSelect";

const STATUSES = Object.keys(STATUS_LABELS) as ApartmentStatus[];

function StatusSelect({ apartment: { _id, apartmentNumber, apartmentStatus } }: { apartment: Apartment }) {
  const [update, { loading, error }] = useMutation(UPDATE_APARTMENT);

  const save = (next: ApartmentStatus) =>
    update({
      variables: { input: { _id, apartmentStatus: next } },
      // Shows the choice at once, Apollo returns the old status after an error
      optimisticResponse: { updateApartmentByAdmin: { __typename: "Apartment", _id, apartmentStatus: next } },
      // The error is shown under the list
    }).catch(() => {});

  return (
    <li>
      <label>
        <span className="number">{apartmentNumber}</span>
        <select
          value={apartmentStatus}
          disabled={loading}
          style={{ color: STATUS_COLORS[apartmentStatus] }}
          onChange={(event) => save(event.target.value as ApartmentStatus)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      {error && <p role="alert">Not saved. Please try again.</p>}
    </li>
  );
}

/** The administrator chooses a floor and changes the status of its apartments */
export default function ApartmentStatuses() {
  const [floor, setFloor] = useState(1);
  const { data, error } = useQuery(GET_APARTMENTS, { fetchPolicy: "cache-and-network" });
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);

  return (
    <section className="statuses">
      <h2>Apartments</h2>
      <FloorSelect floor={floor} onChange={(next) => next && setFloor(next)} />
      {!apartments && <p className="hint">{error ? "Apartments could not be loaded." : "Loading..."}</p>}
      <ul>
        {apartments?.map((apartment) => (
          <StatusSelect key={apartment._id} apartment={apartment} />
        ))}
      </ul>
    </section>
  );
}
