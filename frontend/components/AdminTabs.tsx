import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/admin", "Apartments and inquiries"],
  ["/admin/members", "Members"],
];

export default function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="tabs" aria-label="Admin">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={href === pathname ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
