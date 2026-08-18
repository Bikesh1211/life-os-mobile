import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/core/api/client";
import { CachePolicy } from "./cache-policy";

const MAX_RETRIES = 3;

/**
 * Retries transport failures and 5xx/429/408, never 4xx.
 *
 * Retrying a 400/401/404/422 cannot succeed — it only delays the error state
 * the screen needs to render, so those fail immediately.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) return false;
  if (error instanceof ApiError) return error.isRetryable;
  // Unknown errors are treated as transport problems and get one more chance.
  return failureCount < 1;
}

/** 1s → 2s → 4s, with a ceiling so a long outage never parks a retry for minutes. */
function backoff(attemptIndex: number): number {
  return Math.min(1000 * 2 ** attemptIndex, 30_000);
}

export function getQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        ...CachePolicy.standard,
        retry: shouldRetry,
        retryDelay: backoff,

        // `online` is what makes offline-first work: when the device drops,
        // queries move to `paused` and keep serving cached data instead of
        // failing, and they refetch the moment connectivity returns.
        networkMode: "online",

        // On native there is no window focus; foreground handling is wired
        // through AppState in the provider instead.
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,

        // Show cached data instantly, then revalidate only if it went stale.
        refetchOnMount: true,
      },
      mutations: {
        // Paused while offline and replayed on reconnect. Combined with the
        // persister this is the offline mutation queue.
        networkMode: "online",
        retry: shouldRetry,
        retryDelay: backoff,
      },
    },
  });
}
