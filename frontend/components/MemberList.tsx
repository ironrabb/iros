"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { useMember } from "@/libs/auth";
import { formatDate } from "@/libs/dates";
import { errorCode } from "@/libs/errors";
import { DELETE_MEMBER, GET_MEMBERS, type Member, type MembersInquiry, UPDATE_MEMBER } from "@/libs/queries";
import AdminTabs from "./AdminTabs";
import Icon from "./Icon";
import MemberEditDialog from "./MemberEditDialog";
import SearchField from "./SearchField";

const LIMIT = 20;
const SORTS: Record<string, Pick<MembersInquiry, "sort" | "direction">> = {
  "Newest first": { sort: "createdAt", direction: "DESC" },
  "Oldest first": { sort: "createdAt", direction: "ASC" },
  "Nickname A-Z": { sort: "memberNick", direction: "ASC" },
  "Nickname Z-A": { sort: "memberNick", direction: "DESC" },
};

/** The administrator finds, changes and deletes members */
export default function MemberList() {
  const me = useMember();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("Newest first");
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
        {errorCode(error) === "FORBIDDEN"
          ? "This account is not an administrator."
          : "Members could not be loaded. Please try again later."}
      </p>
    );
  }

  // The old list stays until the new one comes, so the page does not jump while typing
  const answer = (data ?? previousData)?.getAllMembersByAdmin;
  if (!answer) return <p className="hint">Loading...</p>;

  const { list, metaCounter } = answer;
  const total = metaCounter[0]?.total ?? 0;
  const pages = Math.ceil(total / LIMIT);

  const block = ({ _id, memberNick, memberStatus }: Member) => {
    const isActive = memberStatus === "ACTIVE";
    if (isActive && !window.confirm(`Block ${memberNick}? This member will not be able to sign in.`)) return;
    // The error is shown above the table
    updateMember({ variables: { input: { _id, memberStatus: isActive ? "BLOCK" : "ACTIVE" } } }).catch(() => {});
  };

  const remove = async ({ _id, memberNick }: Member) => {
    const question = `Delete ${memberNick}? The account, its favorites and inquiries are deleted forever.`;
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
          <Icon name="users" /> Members
        </h2>
        <div className="filters">
          <SearchField
            label="Search by nickname or phone"
            onSearch={(next) => {
              setText(next);
              setPage(1);
            }}
          />
          <select
            aria-label="Sort"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            {Object.keys(SORTS).map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </div>
        <p className="hint" role="status">
          {total ? `${total} found` : "Nobody found."}
        </p>
        {(deleteState.error || blockState.error) && (
          <p role="alert" className="hint">
            Not saved. Please try again.
          </p>
        )}
        {list.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Nickname</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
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
                  <td>{formatDate(member.createdAt)}</td>
                  <td>
                    <span className={`status ${member.memberStatus === "ACTIVE" ? "new" : "blocked"}`}>
                      {member.memberStatus === "ACTIVE" ? "Active" : "Blocked"}
                    </span>
                    {member.memberType === "ADMIN" && " Admin"}
                  </td>
                  <td>
                    {/* The API does not let admins change themselves here or delete an admin */}
                    {member.memberNick === me?.memberNick ? (
                      "This is you"
                    ) : (
                      <div className="actions">
                        <button
                          type="button"
                          className="mark"
                          aria-label={`Edit ${member.memberNick}`}
                          onClick={() => setEdited(member)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="mark"
                          aria-label={`${member.memberStatus === "ACTIVE" ? "Block" : "Unblock"} ${member.memberNick}`}
                          disabled={isBusy}
                          onClick={() => block(member)}
                        >
                          {member.memberStatus === "ACTIVE" ? "Block" : "Unblock"}
                        </button>
                        {member.memberType !== "ADMIN" && (
                          <button
                            type="button"
                            className="mark delete"
                            aria-label={`Delete ${member.memberNick}`}
                            disabled={isBusy}
                            onClick={() => remove(member)}
                          >
                            Delete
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
          <nav className="pages" aria-label="Pages">
            <button type="button" className="link" disabled={page === 1} onClick={() => setPage(page - 1)}>
              ← Back
            </button>
            <span>
              Page {page} of {pages}
            </span>
            <button type="button" className="link" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Next →
            </button>
          </nav>
        )}
      </section>
      {edited && <MemberEditDialog member={edited} onClose={() => setEdited(null)} />}
    </>
  );
}
