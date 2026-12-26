"use client";

import { Fragment, useState } from "react";
import { useMember } from "@/libs/auth";
import AuthDialog from "./AuthDialog";
import PageNav from "./PageNav";

interface MemberPageProps {
  title: string;
  /** Shown to a visitor who is not signed in */
  hint: string;
  children: React.ReactNode;
}

/** Page for signed in members. The API checks the rights, the page only shows its answer. */
export default function MemberPage({ title, hint, children }: MemberPageProps) {
  const member = useMember();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <main className="page">
      <PageNav />
      <h1>{title}</h1>
      {member ? (
        // Another member starts with an empty page
        <Fragment key={member.accessToken}>{children}</Fragment>
      ) : (
        <>
          <p className="hint">{hint}</p>
          <button type="button" className="primary" onClick={() => setIsAuthOpen(true)}>
            Sign in
          </button>
        </>
      )}
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </main>
  );
}
