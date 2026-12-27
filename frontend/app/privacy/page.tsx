import type { Metadata } from "next";
import PageNav from "@/components/PageNav";
import { EMAIL } from "@/libs/contacts";
import { getTranslate } from "@/libs/serverLanguage";
import type { Text } from "@/libs/language";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("Privacy")} - Iros`,
    description: t("What Iros stores about you, why, for how long and how to delete it"),
  };
}

const SECTIONS: [title: Text, text: Text][] = [
  [
    "What we store",
    "With an inquiry: your name, phone number, comment, the apartment and the time. With an account: your nickname, phone number, favorite apartments and a protected form of your password that nobody can read. If you buy an apartment: your name and phone number.",
  ],
  ["Why", "To contact you about the apartments you ask about, and to show you your favorites and inquiries."],
  ["Who sees it", "Your contacts and inquiries are seen by you and by the administrator of the site."],
  [
    "For how long",
    // The same time as in Inquiry.model.ts of the API
    "We delete an inquiry 3 months after you send it. We keep an account until you ask us to delete it.",
  ],
  [
    "In your browser",
    "After you sign in, your browser keeps your nickname and a sign in key. They are removed when you sign out. If you choose a language, your browser remembers it for a year.",
  ],
  [
    "If you do not agree",
    "You can still look at the building and walk inside the apartments. You cannot send an inquiry or create an account.",
  ],
];

export default async function Privacy() {
  const t = await getTranslate();
  const [beforeEmail, afterEmail] = t(
    "Write to {email} and tell us your nickname or the phone number from your inquiry.",
  ).split("{email}");

  return (
    <main className="page">
      <PageNav />
      <h1>{t("Privacy")}</h1>
      <div className="columns">
        {SECTIONS.map(([title, text]) => (
          <section key={title}>
            <h2>{t(title)}</h2>
            <p>{t(text)}</p>
          </section>
        ))}
        <section>
          <h2>{t("See, correct or delete your data")}</h2>
          <p>
            {beforeEmail}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            {afterEmail}
          </p>
        </section>
      </div>
    </main>
  );
}
