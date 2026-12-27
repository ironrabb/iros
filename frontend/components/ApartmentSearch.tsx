import { useQuery } from "@apollo/client/react";
import { type FormEvent, useEffect, useRef } from "react";
import { type Apartment, GET_APARTMENTS } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import Icon from "./Icon";

/** Opens an apartment by its number */
export default function ApartmentSearch({ onSelect }: { onSelect: (apartment: Apartment) => void }) {
  const { t } = useLanguage();
  const { data } = useQuery(GET_APARTMENTS);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if (event.code !== "KeyK" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      inputRef.current?.select();
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const input = inputRef.current;
    if (!input) return;
    const found = data?.getApartments.list.find(({ apartmentNumber }) => apartmentNumber === Number(input.value));
    if (found) {
      input.value = "";
      input.blur();
      return onSelect(found);
    }
    input.setCustomValidity(t("There is no apartment with this number."));
    input.reportValidity();
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <Icon name="search" />
      <input
        ref={inputRef}
        name="apartment"
        type="search"
        inputMode="numeric"
        aria-label={t("Apartment number")}
        placeholder={t("Apartment, e.g. 1203")}
        required
        onChange={(event) => event.target.setCustomValidity("")}
      />
      <kbd>Ctrl K</kbd>
    </form>
  );
}
