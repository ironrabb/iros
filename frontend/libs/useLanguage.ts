"use client";

import { createContext, useContext } from "react";
import { type Language, LANGUAGE_COOKIE, translator } from "./language";

export const LanguageContext = createContext<Language>("en");

export function useLanguage() {
  const language = useContext(LanguageContext);
  return { language, t: translator(language) };
}

/** The server reads the cookie, so the page has to be refreshed after it */
export function saveLanguage(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=31536000; samesite=lax`;
}
