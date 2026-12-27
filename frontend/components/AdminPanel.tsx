"use client";

import { useMember } from "@/libs/auth";
import { useLanguage } from "@/libs/useLanguage";
import AdminTabs from "./AdminTabs";
import ApartmentStatuses from "./ApartmentStatuses";
import Icon from "./Icon";
import InquiryList from "./InquiryList";

/** The API checks the rights, another member only sees the message of the inquiry list */
export default function AdminPanel() {
  const { t } = useLanguage();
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
        <h2>
          <Icon name="mail" /> {t("Inquiries")}
        </h2>
        <InquiryList />
      </section>
    </>
  );
}
