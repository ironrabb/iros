import type { Metadata } from "next";
import MemberPage from "@/components/MemberPage";
import MyFavorites from "@/components/MyFavorites";

export const metadata: Metadata = {
  title: "My page - Iros",
  robots: { index: false },
};

export default function My() {
  return (
    <MemberPage title="My page" hint="Sign in to see your favorite apartments.">
      <MyFavorites />
    </MemberPage>
  );
}
