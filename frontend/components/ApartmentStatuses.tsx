"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import Link from "next/link";
import { useState } from "react";
import { STATUS_COLORS, STATUS_LABELS } from "@/libs/apartments";
import {
  type Apartment,
  type ApartmentStatus,
  type Buyer,
  GET_APARTMENTS,
  GET_BUYERS,
  UPDATE_APARTMENT,
} from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import BuyerForm from "./BuyerForm";
import FloorSelect from "./FloorSelect";
import Icon from "./Icon";

const STATUSES = Object.keys(STATUS_LABELS) as ApartmentStatus[];

interface StatusSelectProps {
  apartment: Apartment;
  /** Missing while they are loading */
  buyers?: Buyer[];
}

function StatusSelect({
  apartment: { _id, apartmentNumber, apartmentFloor, apartmentStatus },
  buyers,
}: StatusSelectProps) {
  const { t } = useLanguage();
  const [update, { loading, error }] = useMutation(UPDATE_APARTMENT, { refetchQueries: [GET_BUYERS] });
  const buyer = buyers?.find((one) => one._id === _id);

  const save = (next: ApartmentStatus) => {
    // The API deletes the buyer of an apartment that is not sold any more
    if (
      buyer &&
      !window.confirm(
        t("{number} is sold to {name}. Delete the buyer?", { number: apartmentNumber, name: buyer.buyerName }),
      )
    )
      return;
    update({
      variables: { input: { _id, apartmentStatus: next } },
      // Shows the choice at once, Apollo returns the old status after an error
      optimisticResponse: { updateApartmentByAdmin: { __typename: "Apartment", _id, apartmentStatus: next } },
      // The error is shown under the list
    }).catch(() => {});
  };

  return (
    <li>
      <label>
        <span className="number">{apartmentNumber}</span>
        <select
          name="status"
          className="status"
          value={apartmentStatus}
          disabled={loading}
          style={{ color: STATUS_COLORS[apartmentStatus] }}
          onChange={(event) => save(event.target.value as ApartmentStatus)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(STATUS_LABELS[status])}
            </option>
          ))}
        </select>
      </label>
      <Link
        href={`/?floor=${apartmentFloor}&apartment=${_id}`}
        aria-label={t("Open apartment {number}", { number: apartmentNumber })}
      >
        {t("Open")} →
      </Link>
      {error && <p role="alert">{t("Not saved. Please try again.")}</p>}
      {apartmentStatus === "SOLD" && buyers && <BuyerForm apartmentId={_id} buyer={buyer} />}
    </li>
  );
}

/** The administrator chooses a floor and changes the status of its apartments */
export default function ApartmentStatuses() {
  const { t } = useLanguage();
  const [floor, setFloor] = useState(1);
  const { data, error } = useQuery(GET_APARTMENTS, { fetchPolicy: "cache-and-network" });
  const buyers = useQuery(GET_BUYERS, { fetchPolicy: "network-only" });
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);

  return (
    <section className="statuses">
      <h2>
        <Icon name="building" /> {t("Apartments")}
      </h2>
      <FloorSelect floor={floor} onChange={(next) => next && setFloor(next)} />
      {!apartments && <p className="hint">{error ? t("Apartments could not be loaded.") : t("Loading...")}</p>}
      {buyers.error && <p role="alert">{t("Buyers could not be loaded.")}</p>}
      <ul>
        {apartments?.map((apartment) => (
          <StatusSelect key={apartment._id} apartment={apartment} buyers={buyers.data?.getBuyersByAdmin} />
        ))}
      </ul>
    </section>
  );
}
