import type { Metadata } from "next";
import AdminPanel from "@/components/AdminPanel";
import MemberPage from "@/components/MemberPage";

export const metadata: Metadata = {
  title: "Admin - Iros",
  robots: { index: false },
};

export default function Admin() {
  return (
    <MemberPage title="Admin" hint="This page is for the administrator.">
      <AdminPanel />
    </MemberPage>
  );
}
