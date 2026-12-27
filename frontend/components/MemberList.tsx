"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { useMember } from "@/libs/auth";
import { formatDate } from "@/libs/dates";
import { errorCode } from "@/libs/errors";
import { DELETE_MEMBER, GET_MEMBERS, type Member, type MembersInquiry, UPDATE_MEMBER } from "@/libs/queries";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import AdminTabs from "./AdminTabs";
import Icon from "./Icon";
import MemberEditDialog from "./MemberEditDialog";
import SearchField from "./SearchField";

const LIMIT = 20;
const SORTS = {
  "Newest first": { sort: "createdAt", direction: "DESC" },
  "Oldest first": { sort: "createdAt", direction: "ASC" },
  "Nickname A-Z": { sort: "memberNick", direction: "ASC" },
  "Nickname Z-A": { sort: "memberNick", direction: "DESC" },
} satisfies Partial<Record<Text, Pick<MembersInquiry, "sort" | "direction">>>;
const SORT_LABELS = Object.keys(SORTS) as (keyof typeof SORTS)[];

/** The administrator finds, changes and deletes members */
export default function MemberList() {
  const { language, t } = useLanguage();
  const me = useMember();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<keyof typeof SORTS>("Newest first");
  const [text, setText] = useState("");
  const [edited, setEdited] = useState<Member | null>(null);
  const { data, previousData, error, refetch } = useQuery(GET_MEMBERS, {
    variables: { input: { page, limit: LIMIT, text, ...SORTS[sort] } },
    fetchPolicy: "network-only",
  });
  const [deleteMember, deleteState] = useMutation(DELETE_MEMBER);
  const [updateMember, blockState] = useMutation(UPDATE_MEMBER);
  const isBusy = deleteState.loading || blockState.loading;

  if (error) {
    return (
      <p role="alert" className="hint">
        {t(
          errorCode(error) === "FORBIDDEN"
            ? "This account is not an administrator."
            : "Members could not be loaded. Please try again later.",
        )}
      </p>
    );
  }

  // The old list stays until the new one comes, so the page does not jump while typing
  const answer = (data ?? previousData)?.getAllMembersByAdmin;
  if (!answer) return <p className="hint">{t("Loading...")}</p>;

  const { list, metaCounter } = answer;
  const total = metaCounter[0]?.total ?? 0;
  const pages = Math.ceil(total / LIMIT);

  const block = ({ _id, memberNick, memberStatus }: Member) => {
    const isActive = memberStatus === "ACTIVE";
    if (isActive && !window.confirm(t("Block {name}? This member will not be able to sign in.", { name: memberNick })))
      return;
    // The error is shown above the table
    updateMember({ variables: { input: { _id, memberStatus: isActive ? "BLOCK" : "ACTIVE" } } }).catch(() => {});
  };

  const remove = async ({ _id, memberNick }: Member) => {
    const question = t("Delete {name}? The account, its favorites and inquiries are deleted forever.", {
      name: memberNick,
    });
    if (!window.confirm(question)) return;
    try {
      await deleteMember({ variables: { memberId: _id } });
      if (list.length === 1 && page > 1) setPage(page - 1);
      else await refetch();
    } catch {
      // The error is shown above the table
    }
  };

  return (
    <>
      <AdminTabs />
      <section>
        <h2>
          <Icon name="users" /> {t("Members")}
        </h2>
        <div className="filters">
          <SearchField
            label={t("Search by nickname or phone")}
            onSearch={(next) => {
              setText(next);
              setPage(1);
            }}
          />
          <select
            name="sort"
            aria-label={t("Sort")}
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as keyof typeof SORTS);
              setPage(1);
            }}
          >
            {SORT_LABELS.map((label) => (
              <option key={label} value={label}>
                {t(label)}
              </option>
            ))}
          </select>
        </div>
        <p className="hint" role="status">
          {total ? t("{count} found", { count: total }) : t("Nobody found.")}
        </p>
        {(deleteState.error || blockState.error) && (
          <p role="alert" className="hint">
            {t("Not saved. Please try again.")}
          </p>
        )}
        {list.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>{t("Nickname")}</th>
                <th>{t("Phone")}</th>
                <th>{t("Joined")}</th>
                <th>{t("Status")}</th>
                <th>{t("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((member) => (
                <tr key={member._id}>
                  <td className="number">{member.memberNick}</td>
                  <td>
                    {member.memberPhone && (
                      <a href={`tel:${member.memberPhone.replace(/[^\d+]/g, "")}`}>{member.memberPhone}</a>
                    )}
                  </td>
                  <td>{formatDate(member.createdAt, language)}</td>
                  <td>
                    <span className={`status ${member.memberStatus === "ACTIVE" ? "new" : "blocked"}`}>
                      {t(member.memberStatus === "ACTIVE" ? "Active" : "Blocked")}
                    </span>
                    {member.memberType === "ADMIN" && ` ${t("Admin")}`}
                  </td>
                  <td>
                    {/* The API does not let admins change themselves here or delete an admin */}
                    {member.memberNick === me?.memberNick ? (
                      t("This is you")
                    ) : (
                      <div className="actions">
                        <button
                          type="button"
                          className="mark"
                          aria-label={t("Edit {name}", { name: member.memberNick })}
                          onClick={() => setEdited(member)}
                        >
                          {t("Edit")}
                        </button>
                        <button
                          type="button"
                          className="mark"
                          aria-label={t(member.memberStatus === "ACTIVE" ? "Block {name}" : "Unblock {name}", {
                            name: member.memberNick,
                          })}
                          disabled={isBusy}
                          onClick={() => block(member)}
                        >
                          {t(member.memberStatus === "ACTIVE" ? "Block" : "Unblock")}
                        </button>
                        {member.memberType !== "ADMIN" && (
                          <button
                            type="button"
                            className="mark delete"
                            aria-label={t("Delete {name}", { name: member.memberNick })}
                            disabled={isBusy}
                            onClick={() => remove(member)}
                          >
                            {t("Delete")}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <nav className="pages" aria-label={t("Pages")}>
            <button type="button" className="link" disabled={page === 1} onClick={() => setPage(page - 1)}>
              ← {t("Back")}
            </button>
            <span>{t("Page {page} of {pages}", { page, pages })}</span>
            <button type="button" className="link" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              {t("Next")} →
            </button>
          </nav>
        )}
      </section>
      {edited && <MemberEditDialog member={edited} onClose={() => setEdited(null)} />}
    </>
  );
}
