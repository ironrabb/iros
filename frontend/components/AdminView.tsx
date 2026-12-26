"use client";

import Link from "next/link";
import { useState } from "react";
import { setMember, useMember } from "@/libs/auth";
import AuthDialog from "./AuthDialog";
import InquiryList from "./InquiryList";

/** Page of the administrator. The API checks the role, this page only shows its answer. */
export default function AdminView() {
  const member = useMember();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <main className="admin">
      <nav>
        <Link href="/">← Building</Link>
        {member && (
          <button type="button" className="link" onClick={() => setMember(null)}>
            Sign out {member.memberNick}
          </button>
        )}
      </nav>
      <h1>Inquiries</h1>
      {member ? (
        // Another member starts with an empty page
        <InquiryList key={member.accessToken} />
      ) : (
        <>
          <p className="hint">This page is for the administrator.</p>
          <button type="button" className="primary" onClick={() => setIsAuthOpen(true)}>
            Sign in
          </button>
        </>
      )}
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </main>
  );
}
