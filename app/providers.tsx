"use client";

import { LOGIN_PATH } from "@/lib/auth";
import type { AppRouter } from "@/server/routers/_app";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink, TRPCClientError } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import { useState, type ReactNode } from "react";

export const api = createTRPCReact<AppRouter>();

// A signed-out or expired session sends you to the login page, then back here once signed in.
function redirectIfSignedOut(error: unknown) {
  if (
    !(error instanceof TRPCClientError) ||
    error.data?.code !== "UNAUTHORIZED" ||
    window.location.pathname === LOGIN_PATH
  ) {
    return;
  }
  const next = `${window.location.pathname}${window.location.search}`;
  // A full page load rather than router.push, so the signed-out session's cache is thrown away.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${LOGIN_PATH}?next=${encodeURIComponent(next)}`);
}

export function TRPCProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: redirectIfSignedOut }),
        mutationCache: new MutationCache({ onError: redirectIfSignedOut }),
      }),
  );
  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        httpBatchLink({
          url: typeof window === "undefined" ? "http://localhost:3000/api/trpc" : "/api/trpc",
        }),
      ],
    }),
  );

  return (
    <api.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </api.Provider>
  );
}
