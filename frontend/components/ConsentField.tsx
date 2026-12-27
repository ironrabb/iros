import { useLanguage } from "@/libs/useLanguage";

/** The browser does not send the form until the visitor agrees */
export default function ConsentField() {
  const { t } = useLanguage();
  return (
    <label className="consent">
      <input name="consent" type="checkbox" required />
      <span>
        {t("I agree that my name and phone number are stored and used to contact me about apartments.")}{" "}
        {/* A new tab keeps the filled form */}
        <a href="/privacy" target="_blank">
          {t("Privacy")}
        </a>
      </span>
    </label>
  );
}
