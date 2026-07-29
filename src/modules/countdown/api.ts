import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CountdownEvent,
  CountdownListParams,
  CreateCountdownInput,
  UpdateCountdownInput,
} from "./types";

export class CountdownApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "CountdownApiError";
  }
}

function describeNetworkError(err: unknown): CountdownApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new CountdownApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new CountdownApiError(
    err instanceof Error ? err.message : "Network error",
    0,
  );
}

async function request<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const { method = "GET", body, signal } = options;
  const cookie = await getAuthCookieHeader();

  const url = `${Env.apiBaseUrl}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    throw describeNetworkError(err);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new CountdownApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

export const countdownApi = {
  list: (params: CountdownListParams = {}, signal?: AbortSignal) =>
    request<CountdownEvent[]>(`/api/countdown${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<CountdownEvent>(`/api/countdown/${id}`, { signal }),

  create: (data: CreateCountdownInput) =>
    request<CountdownEvent>("/api/countdown", { method: "POST", body: data }),

  update: (id: string, data: UpdateCountdownInput) =>
    request<CountdownEvent>(`/api/countdown/${id}`, {
      method: "PATCH",
      body: data,
    }),

  remove: (id: string) =>
    request<void>(`/api/countdown/${id}`, { method: "DELETE" }),
};
