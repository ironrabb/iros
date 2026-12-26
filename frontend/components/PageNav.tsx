"use client";

import Link from "next/link";
import SiteMenu from "./SiteMenu";

/** Top of every page except the building */
export default function PageNav() {
  return (
    <div className="top">
      <Link href="/">← Home</Link>
      <SiteMenu />
    </div>
  );
}
