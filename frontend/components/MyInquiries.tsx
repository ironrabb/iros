"use client";

import { useQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/libs/dates";
import { GET_MY_INQUIRIES } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import Icon from "./Icon";

/** Inquiries sent by the member, a click opens the apartment in the building */
export default function MyInquiries() {
  const { language, t } = useLanguage();
  const router = useRouter();
  // Always from the API: the status changes when somebody has called, and the cache can belong to another member
  const { data, error } = useQuery(GET_MY_INQUIRIES, { fetchPolicy: "network-only" });
  const list = data?.getMyInquiries.list;

  return (
    <section>
      <h2>
        <Icon name="mail" /> {t("Inquiries")}
      </h2>
      {!list && <p className="hint">{t(error ? "Inquiries could not be loaded." : "Loading...")}</p>}
      {list?.length === 0 && <p className="hint">{t("Nothing here yet. Open an apartment and press “Contact”.")}</p>}
      <ul>
        {list?.map(({ _id, apartmentId, apartmentNumber, inquiryStatus, inquiryMessage, createdAt }) => (
          <li key={_id}>
            <button
              type="button"
              // Apartment 1003 is on floor 10
              onClick={() =>
                router.push(`/?floor=${Math.floor(Number(apartmentNumber) / 100)}&apartment=${apartmentId}`)
              }
            >
              <span className="number">{apartmentNumber}</span>
              <span className={inquiryStatus === "NEW" ? "status contacted" : "status new"}>
                {t(inquiryStatus === "NEW" ? "Sent" : "Contacted")}
              </span>
              <span className="message">{inquiryMessage}</span>
              <span>{formatDate(createdAt, language)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
