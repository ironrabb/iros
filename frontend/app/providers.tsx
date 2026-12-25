"use client";

import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { useState } from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  // Created per render tree, so server requests never share one cache
  const [client] = useState(
    () =>
      new ApolloClient({
        link: new HttpLink({ uri: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3007/graphql" }),
        cache: new InMemoryCache(),
      }),
  );

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
