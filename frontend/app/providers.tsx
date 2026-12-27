"use client";

import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";
import { ApolloProvider } from "@apollo/client/react";
import { useEffect, useState } from "react";
import { getMember, setMember, subscribeMember } from "@/libs/auth";
import { errorCode } from "@/libs/errors";
import type { Language } from "@/libs/language";
import { LanguageContext } from "@/libs/useLanguage";

// In development the API runs on the computer that serves the site, a phone opens it by the address in the network
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  `http://${typeof window === "undefined" ? "localhost" : window.location.hostname}:3007/graphql`;

const authLink = new SetContextLink(({ headers }) => {
  const token = typeof window === "undefined" ? null : getMember()?.accessToken;
  return { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers };
});

// The token has expired or the member was blocked
const errorLink = new ErrorLink(({ error }) => {
  if (errorCode(error) === "UNAUTHENTICATED") setMember(null);
});

export default function Providers({ language, children }: { language: Language; children: React.ReactNode }) {
  // Created per render tree, so server requests never share one cache
  const [client] = useState(
    () =>
      new ApolloClient({
        link: ApolloLink.from([errorLink, authLink, new HttpLink({ uri: API_URL })]),
        cache: new InMemoryCache(),
      }),
  );

  // The next member on this browser must not see the favorites of the previous one
  useEffect(
    () =>
      subscribeMember(() => {
        if (getMember()) client.cache.evict({ id: "ROOT_QUERY", fieldName: "getFavorites" });
      }),
    [client],
  );

  return (
    <ApolloProvider client={client}>
      <LanguageContext value={language}>{children}</LanguageContext>
    </ApolloProvider>
  );
}
