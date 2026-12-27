import type { Metadata } from "next";
import MemberList from "@/components/MemberList";
import MemberPage from "@/components/MemberPage";
import { getTranslate } from "@/libs/serverLanguage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("Members")} - Iros`,
    robots: { index: false },
  };
}

export default async function Members() {
  const t = await getTranslate();

  return (
    <MemberPage title={t("Admin")} hint={t("This page is for the administrator.")}>
      <MemberList />
    </MemberPage>
  );
}
