import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateNoteInput,
  Note,
  NoteListParams,
  NoteTag,
  UpdateNoteInput,
} from "./types";

const request = createApiClient("notes");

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
