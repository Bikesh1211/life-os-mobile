import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateNoteInput,
  Note,
  NoteListParams,
  NoteTag,
  UpdateNoteInput,
} from "./types";

export class NotesApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "NotesApiError";
  }
}

function describeNetworkError(err: unknown): NotesApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new NotesApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new NotesApiError(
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
    throw new NotesApiError(text || res.statusText, res.status);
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

export const notesApi = {
  list: (params: NoteListParams = {}, signal?: AbortSignal) =>
    request<Note[]>(`/api/notes${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Note>(`/api/notes/${id}`, { signal }),

  create: (data: CreateNoteInput) =>
    request<Note>("/api/notes", { method: "POST", body: data }),

  update: (id: string, data: UpdateNoteInput) =>
    request<Note>(`/api/notes/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) =>
    request<void>(`/api/notes/${id}`, { method: "DELETE" }),

  togglePin: (id: string) =>
    request<Note>(`/api/notes/${id}`, {
      method: "PATCH",
      body: { _action: "togglePin" },
    }),

  toggleArchive: (id: string) =>
    request<Note>(`/api/notes/${id}`, {
      method: "PATCH",
      body: { _action: "toggleArchive" },
    }),

  restore: (id: string) =>
    request<Note>(`/api/notes/${id}`, {
      method: "PATCH",
      body: { _action: "restore" },
    }),

  duplicate: (id: string) =>
    request<Note>(`/api/notes/${id}`, {
      method: "PATCH",
      body: { _action: "duplicate" },
    }),

  listTags: (signal?: AbortSignal) =>
    request<NoteTag[]>("/api/notes/tags", { signal }),

  createTag: (data: { name: string; color?: string }) =>
    request<NoteTag>("/api/notes/tags", { method: "POST", body: data }),

  updateTag: (data: { id: string; name?: string; color?: string }) =>
    request<NoteTag>("/api/notes/tags", { method: "PATCH", body: data }),

  deleteTag: (id: string) =>
    request<void>(`/api/notes/tags?id=${id}`, { method: "DELETE" }),
};
