"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/libs/useLanguage";
import AuthDialog from "./AuthDialog";
import SiteMenu from "./SiteMenu";

/** Top of every page except the building */
export default function PageNav() {
  const { t } = useLanguage();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="top">
      <Link href="/">← {t("Home")}</Link>
      <SiteMenu onSignIn={() => setIsAuthOpen(true)} />
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </div>
  );
}
