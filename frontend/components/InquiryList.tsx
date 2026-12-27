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
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import SearchField from "./SearchField";

const LIMIT = 20;

/** Status of an inquiry and a button that changes it, also back after a mistake */
function StatusSwitch({ inquiry: { _id, inquiryName, inquiryStatus } }: { inquiry: Inquiry }) {
  const { t } = useLanguage();
  const [update, { loading, error }] = useMutation(UPDATE_INQUIRY, {
    refetchQueries: [{ query: GET_INQUIRIES, variables: COUNT_NEW }],
  });
  const next: InquiryStatus = inquiryStatus === "NEW" ? "PROCESSED" : "NEW";
  const action: Text = next === "PROCESSED" ? "Mark as contacted" : "Mark as new";

  return (
    <>
      <span className={inquiryStatus === "NEW" ? "status new" : "status contacted"}>{t(LABELS[inquiryStatus])}</span>
      <button
        type="button"
        className="mark"
        aria-label={`${t(action)}: ${inquiryName}`}
        disabled={loading}
        // The error is shown under the button
        onClick={() => update({ variables: { input: { _id, inquiryStatus: next } } }).catch(() => {})}
      >
        {t(action)}
      </button>
      {error && <span role="alert">{t("Not saved. Please try again.")}</span>}
    </>
  );
}

/** Saves all inquiries of the chosen filter, not only the open page */
function ExportButton({ text, status }: { text: string; status: InquiryStatus | null }) {
  const { language, t } = useLanguage();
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
        [t("Date"), t("Apartment"), t("Name"), t("Phone"), t("Message"), t("Status")],
        ...all.map((inquiry) => [
          formatDate(inquiry.createdAt, language),
          String(inquiry.apartmentNumber ?? ""),
          inquiry.inquiryName,
          phoneCell(inquiry.inquiryPhone),
          inquiry.inquiryMessage ?? "",
          t(LABELS[inquiry.inquiryStatus]),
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
        {t(state === "loading" ? "Loading..." : "Save for Excel")}
      </button>
      {state === "failed" && <span role="alert">{t("Not saved. Please try again.")}</span>}
    </>
  );
}

export default function InquiryList() {
  const { language, t } = useLanguage();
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
        {t(
          errorCode(error) === "FORBIDDEN"
            ? "This account is not an administrator."
            : "Inquiries could not be loaded. Please try again later.",
        )}
      </p>
    );
  }
  // The old list stays until the new one comes, so the page does not jump while typing
  const answer = (data ?? previousData)?.getAllInquiriesByAdmin;
  if (!answer) return <p className="hint">{t("Loading...")}</p>;

  const { list, metaCounter } = answer;
  const total = metaCounter[0]?.total ?? 0;
  const pages = Math.ceil(total / LIMIT);
  return (
    <>
      <div className="filters">
        <SearchField
          label={t("Search by name or phone")}
          onSearch={(next) => {
            setText(next);
            setPage(1);
          }}
        />
        <select
          name="status"
          aria-label={t("Status")}
          value={status ?? ""}
          onChange={(event) => {
            setStatus((event.target.value as InquiryStatus) || null);
            setPage(1);
          }}
        >
          <option value="">{t("All")}</option>
          <option value="NEW">{t(LABELS.NEW)}</option>
          <option value="PROCESSED">{t(LABELS.PROCESSED)}</option>
        </select>
        {total > 0 && <ExportButton text={text} status={status} />}
      </div>
      <p className="hint" role="status">
        {total
          ? t("{count} in total, the newest first", { count: total })
          : t(text || status ? "Nothing found." : "No inquiries yet.")}
      </p>
      {list.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>{t("Date")}</th>
              <th>{t("Apartment")}</th>
              <th>{t("Name")}</th>
              <th>{t("Phone")}</th>
              <th>{t("Message")}</th>
              <th>{t("Status")}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((inquiry) => (
              <tr key={inquiry._id}>
                <td>{formatDate(inquiry.createdAt, language)}</td>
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
        <nav className="pages" aria-label={t("Pages")}>
          <button type="button" className="link" disabled={page === 1} onClick={() => setPage(page - 1)}>
            ← {t("Newer")}
          </button>
          <span>{t("Page {page} of {pages}", { page, pages })}</span>
          <button type="button" className="link" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            {t("Older")} →
          </button>
        </nav>
      )}
    </>
  );
}
