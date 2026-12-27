import type { Metadata } from "next";
import MemberList from "@/components/MemberList";
import MemberPage from "@/components/MemberPage";

export const metadata: Metadata = {
  title: "Members - Iros",
  robots: { index: false },
};

export default function Members() {
  return (
    <MemberPage title="Admin" hint="This page is for the administrator.">
      <MemberList />
    </MemberPage>
  );
}
