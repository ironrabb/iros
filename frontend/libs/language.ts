import { ko } from "./ko";

export type Language = "en" | "ko";
/** Only texts with a translation, so TypeScript finds a forgotten one */
export type Text = keyof typeof ko;

export const LANGUAGE_COOKIE = "iros-language";

/** Text in the chosen language. A name in braces without a value stays, its place can hold a link. */
export const translator =
  (language: Language) =>
  (text: Text, values: Record<string, string | number> = {}): string =>
    (language === "ko" ? ko[text] : text).replace(/\{(\w+)\}/g, (name, key) => String(values[key] ?? name));

export type Translate = ReturnType<typeof translator>;
