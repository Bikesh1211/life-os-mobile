import { Platform } from "react-native";

import { clearAuthCookieCache, getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";
import { getNetworkStatus } from "@/core/network/network.service";
import { trackRequest } from "@/core/devtools/perf";

/** Requests that outlive this are almost certainly stuck on a dead network. */
const DEFAULT_TIMEOUT_MS = 20_000;

/** Statuses worth trying again — everything else is a client-side mistake. */
const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public module: string,
    /** Set when the request never reached the server. */
    public isNetworkError = false,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** A transport failure or a server-side status; safe to retry with backoff. */
  get isRetryable(): boolean {
    return this.isNetworkError || RETRYABLE_STATUSES.has(this.status);
  }

  get isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }
}

/** Thrown before any fetch when the device is known to be offline. */
export class OfflineError extends ApiError {
  constructor(module: string) {
    super("You're offline. Showing saved data.", 0, module, true);
    this.name = "OfflineError";
  }
}

export class TimeoutError extends ApiError {
  constructor(module: string, ms: number) {
    super(`Request timed out after ${ms}ms`, 408, module, true);
    this.name = "TimeoutError";
  }
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Override the default timeout for a known-slow endpoint. */
  timeoutMs?: number;
};

export type QueryParams = Record<
  string,
  string | number | boolean | string[] | undefined | null
>;

/**
 * Serialises query params the way the web API routes read them: arrays become
 * comma-joined lists, and empty or absent values are dropped entirely.
 */
export function qs(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length > 0) search.set(key, value.join(","));
    } else {
      search.set(key, String(value));
    }
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

function describeNetworkError(err: unknown, module: string): ApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new ApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
      module,
      true,
    );
  }
  return new ApiError(
    err instanceof Error ? err.message : "Network error",
    0,
    module,
    true,
  );
}

/**
 * Links a caller-supplied signal to an internal timeout controller, so a
 * request aborts on whichever comes first: the screen unmounting (React Query
 * passes its own signal) or the timeout elapsing.
 */
function withTimeout(
  external: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void; timedOut: () => boolean } {
  const controller = new AbortController();
  let didTimeout = false;

  const timer = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (external) {
    if (external.aborted) controller.abort();
    else external.addEventListener("abort", onExternalAbort);
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      external?.removeEventListener("abort", onExternalAbort);
    },
    timedOut: () => didTimeout,
  };
}

/**
 * The mobile app has no local database — every module is a typed client over
 * the web app's Next.js API routes, authenticated with the session cookie.
 *
 * Beyond transport, this client is responsible for the things that make the
 * app survive a bad network: it refuses to fire while offline (so React Query
 * pauses rather than burning a retry budget), enforces a timeout, and retries
 * exactly once after a 401 with a freshly minted cookie — the session cookie
 * is derived from the Supabase token, which Supabase refreshes in the
 * background, so a stale cached cookie is recoverable without bouncing the
 * user to the sign-in screen.
 */
export function createApiClient(module: string) {
  return async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const {
      method = "GET",
      body,
      signal,
      timeoutMs = DEFAULT_TIMEOUT_MS,
    } = options;

    // Fail fast rather than waiting out a timeout on a known-dead connection.
    if (getNetworkStatus().isOffline) throw new OfflineError(module);

    const startedAt = Date.now();

    const send = async (cookie: string): Promise<Response> => {
      const timeout = withTimeout(signal, timeoutMs);
      try {
        return await fetch(`${Env.apiBaseUrl}${path}`, {
          method,
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: timeout.signal,
        });
      } catch (err) {
        if (timeout.timedOut()) throw new TimeoutError(module, timeoutMs);
        // A caller-initiated abort must propagate untouched so React Query can
        // recognise it as a cancellation rather than a failure.
        if (signal?.aborted) throw err;
        throw describeNetworkError(err, module);
      } finally {
        timeout.cleanup();
      }
    };

    let res: Response;
    try {
      res = await send(await getAuthCookieHeader());

      if (res.status === 401) {
        // Cached cookie may have outlived the access token it was built from.
        clearAuthCookieCache();
        res = await send(await getAuthCookieHeader());
      }
    } catch (err) {
      trackRequest({
        module,
        path,
        method,
        durationMs: Date.now() - startedAt,
        ok: false,
      });
      throw err;
    }

    trackRequest({
      module,
      path,
      method,
      durationMs: Date.now() - startedAt,
      ok: res.ok,
      status: res.status,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => res.statusText);
      throw new ApiError(text || res.statusText, res.status, module);
    }

    if (res.status === 204) return undefined as T;
    const text = await res.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  };
}
