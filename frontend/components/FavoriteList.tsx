import { useQuery } from "@apollo/client/react";
import { useFavorites } from "@/libs/favorites";
import { type Apartment, GET_APARTMENTS } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import ApartmentList from "./ApartmentList";

export default function FavoriteList({ onSelect }: { onSelect: (apartment: Apartment) => void }) {
  const { t } = useLanguage();
  const { favorites, error } = useFavorites();
  const { data } = useQuery(GET_APARTMENTS);
  const all = data?.getApartments.list;
  const saved = all && favorites?.flatMap((id) => all.find((apartment) => apartment._id === id) ?? []);

  if (!saved) return <p className="hint">{t(error ? "Favorites could not be loaded." : "Loading...")}</p>;
  if (!saved.length) return <p className="hint">{t("Nothing here yet. Open an apartment and press the heart.")}</p>;
  return <ApartmentList apartments={saved} onSelect={onSelect} />;
}
