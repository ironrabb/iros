import type { Metadata } from "next";
import MemberPage from "@/components/MemberPage";
import ProfileForms from "@/components/ProfileForms";
import { getTranslate } from "@/libs/serverLanguage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("Profile")} - Iros`,
    robots: { index: false },
  };
}

export default async function Profile() {
  const t = await getTranslate();

  return (
    <MemberPage title={t("Profile")} hint={t("Sign in to change your phone number or password.")}>
      <ProfileForms />
    </MemberPage>
  );
}
