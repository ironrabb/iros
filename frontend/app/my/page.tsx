import type { Metadata } from "next";
import MemberPage from "@/components/MemberPage";
import MyFavorites from "@/components/MyFavorites";
import MyInquiries from "@/components/MyInquiries";
import { getTranslate } from "@/libs/serverLanguage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("My page")} - Iros`,
    robots: { index: false },
  };
}

export default async function My() {
  const t = await getTranslate();

  return (
    <MemberPage title={t("My page")} hint={t("Sign in to see your favorite apartments and inquiries.")}>
      <div className="columns">
        <MyFavorites />
        <MyInquiries />
      </div>
    </MemberPage>
  );
}
