"use client";

import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { formatDate } from "@/libs/dates";
import { errorCode } from "@/libs/errors";
import { downloadTable, phoneCell } from "@/libs/excel";
import {
  COUNT_NEW,
  GET_INQUIRIES,
  type Inquiry,
  INQUIRY_LABELS as LABELS,
  type InquiryStatus,
  UPDATE_INQUIRY,
} from "@/libs/queries";
import SearchField from "./SearchField";

const LIMIT = 20;

/** Status of an inquiry and a button that changes it, also back after a mistake */
function StatusSwitch({ inquiry: { _id, inquiryName, inquiryStatus } }: { inquiry: Inquiry }) {
  const [update, { loading, error }] = useMutation(UPDATE_INQUIRY, {
    refetchQueries: [{ query: GET_INQUIRIES, variables: COUNT_NEW }],
  });
  const next: InquiryStatus = inquiryStatus === "NEW" ? "PROCESSED" : "NEW";
  const action = `Mark as ${LABELS[next].toLowerCase()}`;

  return (
    <>
      <span className={inquiryStatus === "NEW" ? "status new" : "status contacted"}>{LABELS[inquiryStatus]}</span>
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

/** Saves all inquiries of the chosen filter, not only the open page */
function ExportButton({ text, status }: { text: string; status: InquiryStatus | null }) {
  const client = useApolloClient();
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");

  const save = async () => {
    setState("loading");
    try {
      const all: Inquiry[] = [];
      for (let page = 1, total = 1; all.length < total; page++) {
        const { data } = await client.query({
          query: GET_INQUIRIES,
          variables: { input: { page, limit: 100, text, status } },
          fetchPolicy: "no-cache",
        });
        const answer = data?.getAllInquiriesByAdmin;
        if (!answer?.list.length) break;
        all.push(...answer.list);
        total = answer.metaCounter[0].total;
      }
      downloadTable(`inquiries-${new Date().toISOString().slice(0, 10)}.csv`, [
        ["Date", "Apartment", "Name", "Phone", "Message", "Status"],
        ...all.map((inquiry) => [
          formatDate(inquiry.createdAt),
          String(inquiry.apartmentNumber ?? ""),
          inquiry.inquiryName,
          phoneCell(inquiry.inquiryPhone),
          inquiry.inquiryMessage ?? "",
          LABELS[inquiry.inquiryStatus],
        ]),
      ]);
      setState("ready");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" className="mark" disabled={state === "loading"} onClick={save}>
        {state === "loading" ? "Loading..." : "Save for Excel"}
      </button>
      {state === "failed" && <span role="alert">Not saved. Please try again.</span>}
    </>
  );
}

export default function InquiryList() {
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<InquiryStatus | null>(null);
  // Always from the API: new inquiries appear, and nobody sees contacts left in the cache by another member
  const { data, previousData, error } = useQuery(GET_INQUIRIES, {
    variables: { input: { page, limit: LIMIT, text, status } },
    fetchPolicy: "network-only",
  });

  if (error) {
    return (
      <p role="alert" className="hint">
        {errorCode(error) === "FORBIDDEN"
          ? "This account is not an administrator."
          : "Inquiries could not be loaded. Please try again later."}
      </p>
    );
  }
  // The old list stays until the new one comes, so the page does not jump while typing
  const answer = (data ?? previousData)?.getAllInquiriesByAdmin;
  if (!answer) return <p className="hint">Loading...</p>;

  const { list, metaCounter } = answer;
  const total = metaCounter[0]?.total ?? 0;
  const pages = Math.ceil(total / LIMIT);
  return (
    <>
      <div className="filters">
        <SearchField
          label="Search by name or phone"
          onSearch={(next) => {
            setText(next);
            setPage(1);
          }}
        />
        <select
          aria-label="Status"
          value={status ?? ""}
          onChange={(event) => {
            setStatus((event.target.value as InquiryStatus) || null);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="NEW">{LABELS.NEW}</option>
          <option value="PROCESSED">{LABELS.PROCESSED}</option>
        </select>
        {total > 0 && <ExportButton text={text} status={status} />}
      </div>
      <p className="hint" role="status">
        {total ? `${total} in total, the newest first` : text || status ? "Nothing found." : "No inquiries yet."}
      </p>
      {list.length > 0 && (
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
                <td>{formatDate(inquiry.createdAt)}</td>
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
      )}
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
