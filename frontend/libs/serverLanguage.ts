import { cookies, headers } from "next/headers";
import { type Language, LANGUAGE_COOKIE, translator } from "./language";

/** The chosen language, on the first visit the language of the browser */
export async function getLanguage(): Promise<Language> {
  const chosen = (await cookies()).get(LANGUAGE_COOKIE)?.value ?? (await headers()).get("accept-language");
  return chosen?.startsWith("ko") ? "ko" : "en";
}

export const getTranslate = async () => translator(await getLanguage());
