"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { errorCode } from "@/libs/errors";
import { GET_INQUIRIES, type Inquiry, type InquiryStatus, UPDATE_INQUIRY } from "@/libs/queries";

const LIMIT = 20;
const LABELS: Record<InquiryStatus, string> = { NEW: "New", PROCESSED: "Contacted" };

const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

/** Status of an inquiry and a button that changes it, also back after a mistake */
function StatusSwitch({ inquiry: { _id, inquiryName, inquiryStatus } }: { inquiry: Inquiry }) {
  const [update, { loading, error }] = useMutation(UPDATE_INQUIRY);
  const next: InquiryStatus = inquiryStatus === "NEW" ? "PROCESSED" : "NEW";
  const action = `Mark as ${LABELS[next].toLowerCase()}`;

  return (
    <>
      <span className={inquiryStatus === "NEW" ? "new" : undefined}>{LABELS[inquiryStatus]}</span>
      <button
        type="button"
        className="mark"
        aria-label={`${action}: ${inquiryName}`}
        disabled={loading}
        // The error is shown under the button
        onClick={() => update({ variables: { input: { _id, inquiryStatus: next } } }).catch(() => {})}
      >
        {action}
      </button>
      {error && <span role="alert">Not saved. Please try again.</span>}
    </>
  );
}

export default function InquiryList() {
  const [page, setPage] = useState(1);
  // Always from the API: new inquiries appear, and nobody sees contacts left in the cache by another member
  const { data, error } = useQuery(GET_INQUIRIES, { variables: { page, limit: LIMIT }, fetchPolicy: "network-only" });

  if (error) {
    return (
      <p role="alert" className="hint">
        {errorCode(error) === "FORBIDDEN"
          ? "This account is not an administrator."
          : "Inquiries could not be loaded. Please try again later."}
      </p>
    );
  }
  if (!data) return <p className="hint">Loading...</p>;

  const { list, metaCounter } = data.getAllInquiriesByAdmin;
  const total = metaCounter[0]?.total ?? 0;
  const pages = Math.ceil(total / LIMIT);
  if (!total) return <p className="hint">No inquiries yet.</p>;

  return (
    <>
      <p className="hint">{total} in total, the newest first</p>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Apartment</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Message</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {list.map((inquiry) => (
            <tr key={inquiry._id}>
              <td>{date.format(new Date(inquiry.createdAt))}</td>
              <td className="number">{inquiry.apartmentNumber}</td>
              <td>{inquiry.inquiryName}</td>
              <td>
                <a href={`tel:${inquiry.inquiryPhone.replace(/[^\d+]/g, "")}`}>{inquiry.inquiryPhone}</a>
              </td>
              <td className="message">{inquiry.inquiryMessage}</td>
              <td>
                <StatusSwitch inquiry={inquiry} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pages > 1 && (
        <nav className="pages" aria-label="Pages">
          <button type="button" className="link" disabled={page === 1} onClick={() => setPage(page - 1)}>
            ← Newer
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" className="link" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Older →
          </button>
        </nav>
      )}
    </>
  );
}
