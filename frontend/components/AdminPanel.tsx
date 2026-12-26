"use client";

import { useMember } from "@/libs/auth";
import ApartmentStatuses from "./ApartmentStatuses";
import InquiryList from "./InquiryList";

/** The API checks the rights, another member only sees the message of the inquiry list */
export default function AdminPanel() {
  const isAdmin = useMember()?.memberType === "ADMIN";

  return (
    <>
      {isAdmin && <ApartmentStatuses />}
      <h2 className="next">Inquiries</h2>
      <InquiryList />
    </>
  );
}
