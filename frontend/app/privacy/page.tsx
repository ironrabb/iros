import type { Metadata } from "next";
import PageNav from "@/components/PageNav";
import { EMAIL } from "@/libs/contacts";

export const metadata: Metadata = {
  title: "Privacy - Iros",
  description: "What Iros stores about you, why, for how long and how to delete it",
};

// The same time as in Inquiry.model.ts of the API
const STORED_FOR = "3 months";

const SECTIONS: [title: string, text: string][] = [
  [
    "What we store",
    "With an inquiry: your name, phone number, comment, the apartment and the time. With an account: your nickname, phone number, favorite apartments and a protected form of your password that nobody can read. If you buy an apartment: your name and phone number.",
  ],
  ["Why", "To contact you about the apartments you ask about, and to show you your favorites and inquiries."],
  ["Who sees it", "Your contacts and inquiries are seen by you and by the administrator of the site."],
  [
    "For how long",
    `We delete an inquiry ${STORED_FOR} after you send it. We keep an account until you ask us to delete it.`,
  ],
  [
    "In your browser",
    "After you sign in, your browser keeps your nickname and a sign in key. They are removed when you sign out.",
  ],
  [
    "If you do not agree",
    "You can still look at the building and walk inside the apartments. You cannot send an inquiry or create an account.",
  ],
];

export default function Privacy() {
  return (
    <main className="page">
      <PageNav />
      <h1>Privacy</h1>
      <div className="columns">
        {SECTIONS.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <section>
          <h2>See, correct or delete your data</h2>
          <p>
            Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and tell us your nickname or the phone number from your
            inquiry.
          </p>
        </section>
      </div>
    </main>
  );
}
