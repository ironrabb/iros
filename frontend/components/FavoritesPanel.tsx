import type { Apartment } from "@/libs/queries";
import FavoriteList from "./FavoriteList";

interface FavoritesPanelProps {
  onSelect: (apartment: Apartment) => void;
  onClose: () => void;
}

export default function FavoritesPanel({ onSelect, onClose }: FavoritesPanelProps) {
  return (
    <aside className="panel" aria-label="Favorites">
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <h2>Favorites</h2>
      <FavoriteList onSelect={onSelect} />
    </aside>
  );
}
