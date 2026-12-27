import { useMutation } from "@apollo/client/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { setMember, type SignedMember } from "@/libs/auth";
import { errorCode } from "@/libs/errors";
import { LOGIN, SIGNUP } from "@/libs/queries";
import ConsentField from "./ConsentField";
import PhoneField from "./PhoneField";

const ERRORS: Record<string, string> = {
  UNAUTHENTICATED: "Wrong nickname or password.",
  FORBIDDEN: "This account is blocked.",
  // The form checks everything else before sending
  BAD_REQUEST: "This nickname is already taken.",
  TOO_MANY_REQUESTS: "Too many attempts. Please try again in 10 minutes.",
};

/** Sign in and sign up in one window */
export default function AuthDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [isNew, setIsNew] = useState(false);
  const [login, loginState] = useMutation(LOGIN);
  const [signup, signupState] = useMutation(SIGNUP);
  const { error, loading } = isNew ? signupState : loginState;

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const finish = ({ memberNick, memberPhone, memberType, accessToken }: SignedMember) => {
    setMember({ memberNick, memberPhone, memberType, accessToken });
    onClose();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { memberNick: String(form.get("nick")), memberPassword: String(form.get("password")) };
    try {
      if (isNew) {
        const { data } = await signup({ variables: { input: { ...input, memberPhone: String(form.get("phone")) } } });
        if (data) finish(data.signup);
      } else {
        const { data } = await login({ variables: { input } });
        if (data) finish(data.login);
      }
    } catch {
      // The error is shown in the form
    }
  };

  // The limits are the same as in MemberInput of the API
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="auth-title" onClose={onClose}>
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <h2 id="auth-title">{isNew ? "Create account" : "Sign in"}</h2>
      <p className="hint">Your account keeps your favorite apartments.</p>
      <form className="form" onSubmit={submit}>
        <label>
          Nickname
          <input
            name="nick"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            required
            maxLength={20}
            {...(isNew && { minLength: 3, pattern: "[A-Za-z0-9_]+", title: "Latin letters, digits and _" })}
          />
        </label>
        <label>
          Password{isNew && " (at least 8 characters)"}
          <input
            name="password"
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            required
            minLength={isNew ? 8 : undefined}
            maxLength={72}
          />
        </label>
        {isNew && (
          <>
            <PhoneField />
            <ConsentField />
          </>
        )}
        {error && (
          <p role="alert">{ERRORS[errorCode(error) ?? ""] ?? "Something went wrong. Please try again later."}</p>
        )}
        <button className="primary" disabled={loading}>
          {loading ? "Please wait..." : isNew ? "Create account" : "Sign in"}
        </button>
      </form>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? "I already have an account" : "Create a new account"}
      </button>
    </dialog>
  );
}
