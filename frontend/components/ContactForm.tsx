import { useMutation, useQuery } from "@apollo/client/react";
import { type FormEvent, useState } from "react";
import { useMember } from "@/libs/auth";
import { errorCode } from "@/libs/errors";
import { CREATE_INQUIRY, GET_CONTACTS } from "@/libs/queries";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import ConsentField from "./ConsentField";
import PhoneField from "./PhoneField";

function errorText(error: unknown): Text {
  const code = errorCode(error);
  if (code === "TOO_MANY_REQUESTS") return "Too many requests. Please try again in 10 minutes.";
  if (code === "BAD_REQUEST") return "Please check your name and phone number.";
  return "The request could not be sent. Please try again later.";
}

interface ContactFormProps {
  apartmentId: string;
  apartmentNumber: number;
}

/** Button that opens a short form, the visitor leaves a phone number for one apartment */
export default function ContactForm({ apartmentId, apartmentNumber }: ContactFormProps) {
  const { t } = useLanguage();
  const member = useMember();
  const [isOpen, setIsOpen] = useState(false);
  const [createInquiry, { data, loading, error }] = useMutation(CREATE_INQUIRY);
  // A member does not type the same name and phone again
  const contacts = useQuery(GET_CONTACTS, { skip: !member, fetchPolicy: "network-only" });
  const last = contacts.data?.getMyInquiries.list[0];
  const name = last?.inquiryName ?? member?.memberNick;
  const phone = contacts.data?.getMyProfile.memberPhone ?? last?.inquiryPhone;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name)).trim();
    createInquiry({
      variables: {
        input: {
          apartmentId,
          inquiryName: text("name"),
          inquiryPhone: text("phone"),
          inquiryMessage: text("message") || null,
        },
      },
      // The error is shown below the form
    }).catch(() => {});
  };

  if (data) {
    return (
      <p className="sent" role="status">
        {t("Thank you! Your request has been sent.")}
      </p>
    );
  }
  if (!isOpen) {
    return (
      <button type="button" className="primary" onClick={() => setIsOpen(true)}>
        {t("Contact")}
      </button>
    );
  }

  if (contacts.loading) return <p className="hint">{t("Loading...")}</p>;

  // The limits are the same as in InquiryInput of the API
  return (
    <form className="form" onSubmit={submit}>
      <label>
        {t("Name")}
        <input
          name="name"
          autoComplete="name"
          defaultValue={name}
          autoFocus={!name}
          required
          minLength={2}
          maxLength={50}
        />
      </label>
      <PhoneField defaultValue={phone} autoFocus={Boolean(name && !phone)} />
      <label>
        {t("Comment (optional)")}
        <textarea
          name="message"
          rows={3}
          maxLength={500}
          defaultValue={t("Hello! I am interested in apartment {number}. Please call me.", { number: apartmentNumber })}
        />
      </label>
      <ConsentField />
      {error && <p role="alert">{t(errorText(error))}</p>}
      <button className="primary" autoFocus={Boolean(phone)} disabled={loading}>
        {t(loading ? "Sending..." : "Send")}
      </button>
    </form>
  );
}
