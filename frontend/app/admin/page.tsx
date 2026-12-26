import type { Metadata } from "next";
import InquiryList from "@/components/InquiryList";
import MemberPage from "@/components/MemberPage";

export const metadata: Metadata = {
  title: "Inquiries - Iros",
  robots: { index: false },
};

export default function Admin() {
  return (
    <MemberPage title="Inquiries" hint="This page is for the administrator.">
      <InquiryList />
    </MemberPage>
  );
}
