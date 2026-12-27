"use client";

import Link from "next/link";
import { useState } from "react";
import AuthDialog from "./AuthDialog";
import SiteMenu from "./SiteMenu";

/** Top of every page except the building */
export default function PageNav() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="top">
      <Link href="/">← Home</Link>
      <SiteMenu onSignIn={() => setIsAuthOpen(true)} />
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </div>
  );
}
