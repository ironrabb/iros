import { useMember } from "@/libs/auth";
import { useFavorites } from "@/libs/favorites";
import { useLanguage } from "@/libs/useLanguage";

/** Heart that saves an apartment, a visitor is asked to sign in first */
export default function FavoriteButton({ apartmentId, onSignIn }: { apartmentId: string; onSignIn: () => void }) {
  const { t } = useLanguage();
  const member = useMember();
  const { favorites, toggle, isSaving } = useFavorites();
  const isSaved = favorites?.includes(apartmentId) ?? false;

  return (
    <button
      type="button"
      className="favorite"
      aria-pressed={isSaved}
      // Until the list is loaded a click could remove a saved apartment
      disabled={isSaving || !favorites}
      onClick={() => (member ? toggle(apartmentId) : onSignIn())}
    >
      <span aria-hidden="true">{isSaved ? "♥" : "♡"}</span> {t(isSaved ? "In favorites" : "Add to favorites")}
    </button>
  );
}
