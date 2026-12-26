import Link from "next/link";
import { setMember, useMember } from "@/libs/auth";
import { useFavorites } from "@/libs/favorites";

export default function AccountMenu({ onSignIn, onFavorites }: { onSignIn: () => void; onFavorites: () => void }) {
  const member = useMember();
  const { favorites } = useFavorites();

  if (!member) {
    return (
      <nav className="account">
        <button type="button" onClick={onSignIn}>
          Sign in
        </button>
      </nav>
    );
  }
  return (
    <nav className="account">
      <span className="nick">{member.memberNick}</span>
      {member.memberType === "ADMIN" && <Link href="/admin">Admin</Link>}
      <button type="button" aria-label="Favorites" onClick={onFavorites}>
        <span className="heart">♥</span> {favorites?.length ?? ""}
      </button>
      <button type="button" onClick={() => setMember(null)}>
        Sign out
      </button>
    </nav>
  );
}
