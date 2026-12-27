import { useRouter } from "next/navigation";
import { saveLanguage, useLanguage } from "@/libs/useLanguage";
import Icon from "./Icon";

/** One button with the name of the other language, a click changes the site to it */
export default function LanguageSwitch() {
  const router = useRouter();
  const next = useLanguage().language === "en" ? "ko" : "en";

  return (
    <button
      type="button"
      lang={next}
      onClick={() => {
        saveLanguage(next);
        // Keeps the open floor and apartment
        router.refresh();
      }}
    >
      <Icon name="globe" /> {next === "ko" ? "한국어" : "English"}
    </button>
  );
}
