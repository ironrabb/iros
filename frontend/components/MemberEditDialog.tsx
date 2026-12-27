import { useMutation } from "@apollo/client/react";
import { type FormEvent, useEffect, useRef } from "react";
import { errorCode } from "@/libs/errors";
import { type Member, UPDATE_MEMBER } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import PhoneField from "./PhoneField";

/** The administrator changes the data of another member */
export default function MemberEditDialog({ member, onClose }: { member: Member; onClose: () => void }) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const [update, { loading, error }] = useMutation(UPDATE_MEMBER);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      _id: member._id,
      memberNick: String(form.get("nick")),
      memberPhone: String(form.get("phone")) || undefined,
      memberType: form.get("type") as Member["memberType"],
    };
    try {
      await update({ variables: { input } });
      onClose();
    } catch {
      // The error is shown in the form
    }
  };

  // The limits are the same as in MemberUpdate of the API
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="edit-title" onClose={onClose}>
      <button type="button" className="close" aria-label={t("Close")} onClick={onClose}>
        ×
      </button>
      <h2 id="edit-title">{t("Edit {name}", { name: member.memberNick })}</h2>
      <form className="form" onSubmit={submit}>
        <label>
          {t("Nickname")}
          <input
            name="nick"
            autoComplete="off"
            autoCapitalize="none"
            defaultValue={member.memberNick}
            required
            minLength={3}
            maxLength={20}
            pattern="[A-Za-z0-9_]+"
            title={t("Latin letters, digits and _")}
          />
        </label>
        {/* Members from before the phone was asked at sign up can stay without it */}
        <PhoneField defaultValue={member.memberPhone ?? undefined} required={Boolean(member.memberPhone)} />
        <label>
          {t("Role")}
          <select name="type" defaultValue={member.memberType}>
            <option value="USER">{t("User")}</option>
            <option value="ADMIN">{t("Admin, sees and changes everything here")}</option>
          </select>
        </label>
        {error && (
          <p role="alert">
            {t(
              errorCode(error) === "BAD_REQUEST"
                ? "This nickname is already taken."
                : "Not saved. Please try again later.",
            )}
          </p>
        )}
        <button className="primary" disabled={loading}>
          {t(loading ? "Saving..." : "Save")}
        </button>
      </form>
    </dialog>
  );
}
