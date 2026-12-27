import type { Metadata } from "next";
import MemberPage from "@/components/MemberPage";
import ProfileForms from "@/components/ProfileForms";

export const metadata: Metadata = {
  title: "Profile - Iros",
  robots: { index: false },
};

export default function Profile() {
  return (
    <MemberPage title="Profile" hint="Sign in to change your phone number or password.">
      <ProfileForms />
    </MemberPage>
  );
}
