"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import type { FormEvent } from "react";
import { getMember, setMember } from "@/libs/auth";
import { errorCode } from "@/libs/errors";
import { GET_PROFILE, type Profile, UPDATE_PASSWORD, UPDATE_PROFILE } from "@/libs/queries";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import Icon from "./Icon";
import PhoneField from "./PhoneField";

const FAILED: Text = "Not saved. Please try again later.";

// The limits in both forms are the same as in MemberInput and PasswordUpdate of the API
function ContactsForm({ profile }: { profile: Profile }) {
  const { t } = useLanguage();
  const [update, { data, loading, error }] = useMutation(UPDATE_PROFILE);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { memberNick: String(form.get("nick")), memberPhone: String(form.get("phone")) };
    try {
      await update({ variables: { input } });
      const member = getMember();
      if (member) setMember({ ...member, memberNick: input.memberNick });
    } catch {
      // The error is shown in the form
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        {t("Nickname, you sign in with it")}
        <input
          name="nick"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={profile.memberNick}
          required
          minLength={3}
          maxLength={20}
          pattern="[A-Za-z0-9_]+"
          title={t("Latin letters, digits and _")}
        />
      </label>
      <PhoneField defaultValue={profile.memberPhone ?? undefined} />
      {error && (
        <p role="alert">{t(errorCode(error) === "BAD_REQUEST" ? "This nickname is already taken." : FAILED)}</p>
      )}
      {data && !loading && (
        <p className="sent" role="status">
          {t("Saved.")}
        </p>
      )}
      <button className="primary" disabled={loading}>
        {t(loading ? "Saving..." : "Save")}
      </button>
    </form>
  );
}

const PASSWORD_ERRORS: Record<string, Text> = {
  FORBIDDEN: "The current password is wrong.",
  TOO_MANY_REQUESTS: "Too many attempts. Please try again in 10 minutes.",
};

function PasswordForm() {
  const { t } = useLanguage();
  const [update, { data, loading, error }] = useMutation(UPDATE_PASSWORD);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const input = { currentPassword: String(form.get("current")), newPassword: String(form.get("new")) };
    try {
      const result = await update({ variables: { input } });
      const member = getMember();
      // The old token has stopped working
      if (member && result.data) setMember({ ...member, accessToken: result.data.updateMyPassword.accessToken });
      element.reset();
    } catch {
      // The error is shown in the form
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        {t("Current password")}
        <input name="current" type="password" autoComplete="current-password" required maxLength={72} />
      </label>
      <label>
        {t("New password (at least 8 characters)")}
        <input name="new" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      {error && <p role="alert">{t(PASSWORD_ERRORS[errorCode(error) ?? ""] ?? FAILED)}</p>}
      {data && !loading && (
        <p className="sent" role="status">
          {t("The password is changed. Other devices are signed out.")}
        </p>
      )}
      <button className="primary" disabled={loading}>
        {t(loading ? "Saving..." : "Change password")}
      </button>
    </form>
  );
}

/** The member changes the nickname, the phone number and the password */
export default function ProfileForms() {
  const { t } = useLanguage();
  // Always from the API: the cache can belong to another member
  const { data, error } = useQuery(GET_PROFILE, { fetchPolicy: "network-only" });

  if (!data) return <p className="hint">{t(error ? "The profile could not be loaded." : "Loading...")}</p>;

  return (
    <div className="columns">
      <section>
        <h2>
          <Icon name="user" /> {t("Contacts")}
        </h2>
        <ContactsForm profile={data.getMyProfile} />
      </section>
      <section>
        <h2>
          <Icon name="lock" /> {t("Password")}
        </h2>
        <PasswordForm />
      </section>
    </div>
  );
}
