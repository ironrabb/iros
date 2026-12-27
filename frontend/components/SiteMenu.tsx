import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setMember, useMember } from "@/libs/auth";
import { useFavorites } from "@/libs/favorites";
import { COUNT_NEW, GET_INQUIRIES } from "@/libs/queries";
import Icon, { type IconName } from "./Icon";

interface SiteMenuProps {
  onSignIn: () => void;
  /** Only next to the building: the page is already open, so it goes back to the whole building */
  onHome?: () => void;
}

/** Links of the site: a sidebar on a wide screen, a popover behind one button on a narrow one */
export default function SiteMenu({ onSignIn, onHome }: SiteMenuProps) {
  const member = useMember();
  const { favorites } = useFavorites();
  const pathname = usePathname();
  const isAdmin = member?.memberType === "ADMIN";
  const { data } = useQuery(GET_INQUIRIES, { variables: COUNT_NEW, skip: !isAdmin, fetchPolicy: "network-only" });
  const newInquiries = isAdmin && data?.getAllInquiriesByAdmin.metaCounter[0]?.total;

  const link = (href: string, icon: IconName, label: string, badge?: React.ReactNode) => (
    <Link href={href} aria-current={href === pathname ? "page" : undefined}>
      <Icon name={icon} /> {label} {badge}
    </Link>
  );
  const favoriteCount = Boolean(favorites?.length) && <span className="badge">♥ {favorites?.length}</span>;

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
        // Every choice closes the popover
        onClick={(event) => event.currentTarget.hidePopover()}
      >
        <div className="logo" aria-hidden="true">
          <Icon name="building" />
          IROS
          <small>Premium Living</small>
        </div>
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={onHome}>
          <Icon name="home" /> Home
        </Link>
        {member && link("/my", "user", "My page", favoriteCount)}
        {member && link("/profile", "settings", "Profile")}
        {isAdmin &&
          link("/admin", "shield", "Admin", Boolean(newInquiries) && <span className="badge">{newInquiries} new</span>)}
        {isAdmin && link("/admin/members", "users", "Members")}
        {link("/help", "help", "Help")}

        <div className="promo">
          <p>
            Look around
            <br />
            before you call
          </p>
          <Link href="/help">Learn more →</Link>
        </div>
        {member ? (
          <div className="user">
            <span className="avatar" aria-hidden="true">
              {member.memberNick[0].toUpperCase()}
            </span>
            <span>
              {member.memberNick}
              <small>{isAdmin ? "Administrator" : "Member"}</small>
            </span>
            <button type="button" aria-label="Sign out" title="Sign out" onClick={() => setMember(null)}>
              <Icon name="signOut" />
            </button>
          </div>
        ) : (
          <button type="button" className="signin" onClick={onSignIn}>
            Sign in
          </button>
        )}
      </nav>
    </div>
  );
}
