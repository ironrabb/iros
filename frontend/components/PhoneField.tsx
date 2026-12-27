import { useLanguage } from "@/libs/useLanguage";

interface PhoneFieldProps {
  defaultValue?: string;
  autoFocus?: boolean;
  required?: boolean;
}

/** The format is the same as phonePattern of the API. No placeholder: a grey number looks like a filled field. */
export default function PhoneField({ defaultValue, autoFocus, required = true }: PhoneFieldProps) {
  const { t } = useLanguage();
  return (
    <label>
      {t("Phone")}
      <input
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        title={t("Digits, spaces, brackets and dashes, for example +82 10 1234 5678")}
        required={required}
        pattern="\+?\d[\d \(\)\-]{6,19}"
      />
    </label>
  );
}
