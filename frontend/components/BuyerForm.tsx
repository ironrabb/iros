import { useMutation } from "@apollo/client/react";
import type { FormEvent } from "react";
import { type Buyer, GET_BUYERS, UPDATE_BUYER } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";

/** The administrator writes down who bought the apartment, visitors never see it */
export default function BuyerForm({ apartmentId, buyer }: { apartmentId: string; buyer?: Buyer }) {
  const { t } = useLanguage();
  const [update, { data, loading, error }] = useMutation(UPDATE_BUYER, { refetchQueries: [GET_BUYERS] });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      _id: apartmentId,
      buyerName: String(form.get("buyer")).trim(),
      buyerPhone: String(form.get("phone")).trim() || null,
    };
    // The error is shown below the fields
    update({ variables: { input } }).catch(() => {});
  };

  // The limits are the same as in BuyerUpdate of the API
  return (
    <form onSubmit={submit}>
      <div className="filters">
        <input
          name="buyer"
          aria-label={t("Sold to")}
          placeholder={t("Sold to: name")}
          autoComplete="off"
          defaultValue={buyer?.buyerName}
          required
          minLength={2}
          maxLength={50}
        />
        <input
          name="phone"
          type="tel"
          aria-label={t("Phone of the buyer")}
          placeholder={t("Phone (optional)")}
          autoComplete="off"
          defaultValue={buyer?.buyerPhone ?? undefined}
          pattern="\+?\d[\d \(\)\-]{6,19}"
          title={t("Digits, spaces, brackets and dashes, for example +82 10 1234 5678")}
        />
        <button className="mark" disabled={loading}>
          {t("Save")}
        </button>
      </div>
      {error && <p role="alert">{t("Not saved. Please try again.")}</p>}
      {data && !loading && (
        <p className="sent" role="status">
          {t("Saved.")}
        </p>
      )}
    </form>
  );
}
