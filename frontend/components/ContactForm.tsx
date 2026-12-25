import { CombinedGraphQLErrors } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { type FormEvent, useState } from "react";
import { CREATE_INQUIRY } from "@/libs/queries";

function errorText(error: unknown) {
  // The API puts the code next to the message, not in the extensions
  const code = CombinedGraphQLErrors.is(error) && (error.errors[0] as { code?: string }).code;
  if (code === "TOO_MANY_REQUESTS") return "Too many requests. Please try again in 10 minutes.";
  if (code === "BAD_REQUEST") return "Please check your name and phone number.";
  return "The request could not be sent. Please try again later.";
}

/** Button that opens a short form, the visitor leaves a phone number for one apartment */
export default function ContactForm({ apartmentId }: { apartmentId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [createInquiry, { data, loading, error }] = useMutation(CREATE_INQUIRY);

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
        Thank you! Your request has been sent.
      </p>
    );
  }
  if (!isOpen) {
    return (
      <button type="button" className="primary" onClick={() => setIsOpen(true)}>
        Contact
      </button>
    );
  }

  // The limits are the same as in InquiryInput of the API
  return (
    <form className="contact" onSubmit={submit}>
      <label>
        Name
        <input name="name" autoComplete="name" autoFocus required minLength={2} maxLength={50} />
      </label>
      <label>
        Phone
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+82 10 1234 5678"
          title="Digits, spaces, brackets and dashes, for example +82 10 1234 5678"
          required
          pattern="\+?\d[\d \(\)\-]{6,19}"
        />
      </label>
      <label>
        Comment (optional)
        <textarea name="message" rows={2} maxLength={500} />
      </label>
      {error && <p role="alert">{errorText(error)}</p>}
      <button className="primary" disabled={loading}>
        {loading ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
