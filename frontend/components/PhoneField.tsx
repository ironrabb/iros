interface PhoneFieldProps {
  defaultValue?: string;
  autoFocus?: boolean;
}

/** The format is the same as phonePattern of the API. No placeholder: a grey number looks like a filled field. */
export default function PhoneField({ defaultValue, autoFocus }: PhoneFieldProps) {
  return (
    <label>
      Phone
      <input
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        title="Digits, spaces, brackets and dashes, for example +82 10 1234 5678"
        required
        pattern="\+?\d[\d \(\)\-]{6,19}"
      />
    </label>
  );
}
