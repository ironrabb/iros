"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/libs/useLanguage";
import FavoriteList from "./FavoriteList";
import Icon from "./Icon";

/** Favorite apartments on the page of the member, a click opens the apartment in the building */
export default function MyFavorites() {
  const { t } = useLanguage();
  const router = useRouter();

  return (
    <section>
      <h2>
        <Icon name="heart" /> {t("Favorites")}
      </h2>
      <FavoriteList onSelect={({ _id, apartmentFloor }) => router.push(`/?floor=${apartmentFloor}&apartment=${_id}`)} />
    </section>
  );
}
