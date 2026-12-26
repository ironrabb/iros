import Link from "next/link";
import { usePathname } from "next/navigation";
import { setMember, useMember } from "@/libs/auth";
import { useFavorites } from "@/libs/favorites";

interface SiteMenuProps {
  /** Only next to the building, the other pages have no panel and no sign in window for the menu */
  onSignIn?: () => void;
  onFavorites?: () => void;
}

/** One button that opens all links of the site. The browser closes the popover on Escape and on a click outside. */
export default function SiteMenu({ onSignIn, onFavorites }: SiteMenuProps) {
  const member = useMember();
  const { favorites } = useFavorites();
  const isHome = usePathname() === "/";

  return (
    <div className="account">
      <button type="button" className="burger" aria-label="Menu" popoverTarget="menu">
        ☰
      </button>
      <nav
        id="menu"
        className="menu"
        popover="auto"
        aria-label="Site"
        // Every choice closes the menu
        onClick={(event) => event.currentTarget.hidePopover()}
      >
        {member && <p className="hint">{member.memberNick}</p>}
        {!isHome && <Link href="/">Home</Link>}
        <Link href="/my">My page</Link>
        {member && onFavorites && (
          <button type="button" onClick={onFavorites}>
            Favorites <span className="heart">♥</span> {favorites?.length ?? ""}
          </button>
        )}
        <Link href="/help">Help</Link>
        {member?.memberType === "ADMIN" && <Link href="/admin">Admin</Link>}
        {member ? (
          <button type="button" onClick={() => setMember(null)}>
            Sign out
          </button>
        ) : (
          onSignIn && (
            <button type="button" onClick={onSignIn}>
              Sign in
            </button>
          )
        )}
      </nav>
    </div>
  );
}
