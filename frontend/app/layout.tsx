import type { Metadata } from "next";
import { getLanguage, getTranslate } from "@/libs/serverLanguage";
import Providers from "./providers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return { title: "Iros", description: t("Choose an apartment in a 20-floor building") };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const language = await getLanguage();

  return (
    // Browser extensions add attributes to <html> before React starts, which is harmless
    <html lang={language} suppressHydrationWarning>
      <body>
        <Providers language={language}>{children}</Providers>
      </body>
    </html>
  );
}
