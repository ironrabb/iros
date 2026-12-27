import type { Metadata } from "next";
import AdminPanel from "@/components/AdminPanel";
import MemberPage from "@/components/MemberPage";
import { getTranslate } from "@/libs/serverLanguage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("Admin")} - Iros`,
    robots: { index: false },
  };
}

export default async function Admin() {
  const t = await getTranslate();

  return (
    <MemberPage title={t("Admin")} hint={t("This page is for the administrator.")}>
      <AdminPanel />
    </MemberPage>
  );
}
