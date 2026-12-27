import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import PageNav from "@/components/PageNav";
import { EMAIL, PHONE } from "@/libs/contacts";
import { getTranslate } from "@/libs/serverLanguage";
import type { Text } from "@/libs/language";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: `${t("Help")} - Iros`,
    description: t("How to choose an apartment, walk inside and leave an inquiry"),
  };
}

const QUESTIONS: [question: Text, answer: Text][] = [
  [
    "How do I choose an apartment?",
    "Click a floor of the building or use the list “Choose a floor”. Then click an apartment to see its area, rooms and price. On a phone, the first tap highlights a floor and the second one opens it.",
  ],
  [
    "How do I walk inside?",
    "Open an apartment and press “Walk inside”. On a computer, walk with W A S D and look around with the mouse. Press Esc to show the cursor and once more to leave. On a phone, walk with the joystick and look around with a finger.",
  ],
  [
    "How do I ask about an apartment?",
    "Open the apartment, press “Contact” and leave your name and phone number. You do not need an account for this. If you sign in first, the form remembers your contacts and you see your inquiries on My page.",
  ],
  [
    "What do the statuses mean?",
    "Available: you can ask about the apartment. Reserved: somebody is already interested, but you can still leave a request. Sold: the apartment has an owner.",
  ],
  [
    "How do I save an apartment?",
    "Sign in and press “Add to favorites”. You find the saved apartments in the menu, on My page.",
  ],
  ["Can I pay on this site?", "No. The site shows the apartments and passes on your request."],
  [
    "I forgot my password. What can I do?",
    "A password cannot be restored yet. You can create a new account with another nickname. If you remember the password, sign in and change it on the page Profile.",
  ],
];

export default async function Help() {
  const t = await getTranslate();

  return (
    <main className="page">
      <PageNav />
      <h1>{t("Help")}</h1>
      <div className="columns">
        <div>
          {QUESTIONS.map(([question, answer]) => (
            <details key={question}>
              <summary>{t(question)}</summary>
              <p>{t(answer)}</p>
            </details>
          ))}
        </div>
        <section>
          <h2>
            <Icon name="mail" /> {t("Contact us")}
          </h2>
          <p>
            {t("Phone")}: <a href={`tel:${PHONE.replaceAll(" ", "")}`}>{PHONE}</a>
          </p>
          <p>
            {t("Email")}: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p>
            <Link href="/privacy">{t("What we store about you")}</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
