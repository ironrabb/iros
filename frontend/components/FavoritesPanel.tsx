import { useQuery } from "@apollo/client/react";
import { useFavorites } from "@/libs/favorites";
import { type Apartment, GET_APARTMENTS } from "@/libs/queries";
import ApartmentList from "./ApartmentList";

interface FavoritesPanelProps {
  onSelect: (apartment: Apartment) => void;
  onClose: () => void;
}

export default function FavoritesPanel({ onSelect, onClose }: FavoritesPanelProps) {
  const { favorites, error } = useFavorites();
  const { data } = useQuery(GET_APARTMENTS);
  const all = data?.getApartments.list;
  const saved = all && favorites?.flatMap((id) => all.find((apartment) => apartment._id === id) ?? []);

  return (
    <aside className="panel" aria-label="Favorites">
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <h2>Favorites</h2>
      {!saved && <p className="hint">{error ? "Favorites could not be loaded." : "Loading..."}</p>}
      {saved?.length === 0 && <p className="hint">Nothing here yet. Open an apartment and press the heart.</p>}
      {saved && <ApartmentList apartments={saved} onSelect={onSelect} />}
    </aside>
  );
}
