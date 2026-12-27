import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";

const TABS: [href: string, label: Text][] = [
  ["/admin", "Apartments and inquiries"],
  ["/admin/members", "Members"],
];

export default function AdminTabs() {
  const { t } = useLanguage();
  const pathname = usePathname();

  return (
    <nav className="tabs" aria-label={t("Admin")}>
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={href === pathname ? "page" : undefined}>
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}
