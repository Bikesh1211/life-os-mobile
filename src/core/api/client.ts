import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public module: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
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
    );
  }
  return new ApiError(
    err instanceof Error ? err.message : "Network error",
    0,
    module,
  );
}

/**
 * The mobile app has no local database — every module is a typed client over
 * the web app's Next.js API routes, authenticated with the session cookie.
 */
export function createApiClient(module: string) {
  return async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const { method = "GET", body, signal } = options;
    const cookie = await getAuthCookieHeader();

    let res: Response;
    try {
      res = await fetch(`${Env.apiBaseUrl}${path}`, {
        method,
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
      });
    } catch (err) {
      throw describeNetworkError(err, module);
    }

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
