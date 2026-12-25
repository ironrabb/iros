import { CombinedGraphQLErrors } from "@apollo/client";

/** Code of an API error. The API puts it next to the message, not in the extensions. */
export const errorCode = (error: unknown): string | undefined =>
  CombinedGraphQLErrors.is(error) ? (error.errors[0] as { code?: string }).code : undefined;
