"use client";

import { useMember } from "@/libs/auth";
import AdminTabs from "./AdminTabs";
import ApartmentStatuses from "./ApartmentStatuses";
import InquiryList from "./InquiryList";

/** The API checks the rights, another member only sees the message of the inquiry list */
export default function AdminPanel() {
  const isAdmin = useMember()?.memberType === "ADMIN";

  return (
    <>
      {isAdmin && (
        <>
          <AdminTabs />
          <ApartmentStatuses />
        </>
      )}
      <section>
        <h2>Inquiries</h2>
        <InquiryList />
      </section>
    </>
  );
}
