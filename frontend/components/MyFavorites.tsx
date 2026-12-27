"use client";

import { useRouter } from "next/navigation";
import FavoriteList from "./FavoriteList";
import Icon from "./Icon";

/** Favorite apartments on the page of the member, a click opens the apartment in the building */
export default function MyFavorites() {
  const router = useRouter();

  return (
    <section>
      <h2>
        <Icon name="heart" /> Favorites
      </h2>
      <FavoriteList onSelect={({ _id, apartmentFloor }) => router.push(`/?floor=${apartmentFloor}&apartment=${_id}`)} />
    </section>
  );
}
