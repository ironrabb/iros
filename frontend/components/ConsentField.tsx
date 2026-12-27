/** The browser does not send the form until the visitor agrees */
export default function ConsentField() {
  return (
    <label className="consent">
      <input name="consent" type="checkbox" required />
      <span>I agree that my name and phone number are stored and used to contact me about apartments.</span>
    </label>
  );
}
