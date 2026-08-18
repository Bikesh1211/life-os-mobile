import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  entityMutationKeys,
  registerEntityMutations,
  registerIdMutation,
} from "@/core/offline/entity-mutations";
import { patchLists, removeFromLists } from "@/core/offline/optimistic";
import { cache, keepPrevious } from "@/core/query/cache-policy";

import { notesApi } from "./api";
import type {
  CreateNoteInput,
  Note,
  NoteListParams,
  UpdateNoteInput,
} from "./types";

export const notesKeys = {
  all: ["notes"] as const,
  list: (params: NoteListParams) => [...notesKeys.all, "list", params] as const,
  note: (id: string) => [...notesKeys.all, "note", id] as const,
  tags: () => [...notesKeys.all, "tags"] as const,
};

/** Only these caches hold `Note[]`; the domain root also covers tags. */
const notesListPrefix = [...notesKeys.all, "list"] as const;

export const notesMutationKeys = {
  ...entityMutationKeys("notes"),
  togglePin: ["notes", "toggle-pin"] as const,
  toggleArchive: ["notes", "toggle-archive"] as const,
  restore: ["notes", "restore"] as const,
  duplicate: ["notes", "duplicate"] as const,
  createTag: ["notes", "create-tag"] as const,
  deleteTag: ["notes", "delete-tag"] as const,
};

function draftNote(input: CreateNoteInput, tempId: string): Note {
  const now = new Date().toISOString();
  return {
    id: tempId,
    userId: "",
    title: input.title ?? "Untitled",
    content: input.content ?? null,
    contentJson: null,
    excerpt: input.content?.slice(0, 140) ?? null,
    coverImage: null,
    category: input.category ?? "personal",
    tags: [],
    isPinned: false,
    status: "draft",
    folderId: null,
    reminderDate: null,
    priority: "medium",
    color: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

/** Flips one boolean field of a cached note across every cached list. */
function toggleField(
  queryClient: QueryClient,
  id: string,
  apply: (note: Note) => Partial<Note>,
): void {
  patchLists<Note>(queryClient, notesListPrefix, (notes) =>
    notes.map((note) => (note.id === id ? { ...note, ...apply(note) } : note)),
  );
}

export function registerNoteMutations(queryClient: QueryClient): void {
  registerEntityMutations<Note, CreateNoteInput, UpdateNoteInput>(queryClient, {
    domain: "notes",
    // Narrow: `["notes"]` also covers `["notes","tags"]`, an array of
    // NoteTags — a draft Note must never be spliced into it.
    patchPrefix: notesListPrefix,
    invalidatePrefix: notesKeys.all,
    api: {
      create: (input) => notesApi.create(input),
      update: (id, data) => notesApi.update(id, data),
      remove: (id) => notesApi.remove(id),
    },
    draft: draftNote,
  });

  registerIdMutation<string>(queryClient, {
    key: notesMutationKeys.togglePin,
    invalidatePrefix: notesKeys.all,
    mutationFn: (id) => notesApi.togglePin(id),
    optimistic: (id) =>
      toggleField(queryClient, id, (note) => ({ isPinned: !note.isPinned })),
  });

  registerIdMutation<string>(queryClient, {
    key: notesMutationKeys.toggleArchive,
    invalidatePrefix: notesKeys.all,
    mutationFn: (id) => notesApi.toggleArchive(id),
    optimistic: (id) =>
      toggleField(queryClient, id, (note) => ({
        status: note.status === "archived" ? "draft" : "archived",
      })),
  });

  registerIdMutation<string>(queryClient, {
    key: notesMutationKeys.restore,
    invalidatePrefix: notesKeys.all,
    mutationFn: (id) => notesApi.restore(id),
    optimistic: (id) =>
      toggleField(queryClient, id, () => ({ deletedAt: null, status: "draft" })),
  });

  // Duplication has no predictable client-side result (the server assigns the
  // id and the copied title), so it settles with a refetch rather than a guess.
  registerIdMutation<string>(queryClient, {
    key: notesMutationKeys.duplicate,
    invalidatePrefix: notesKeys.all,
    mutationFn: (id) => notesApi.duplicate(id),
  });

  registerIdMutation<{ name: string; color?: string }>(queryClient, {
    key: notesMutationKeys.createTag,
    invalidatePrefix: notesKeys.tags(),
    mutationFn: (data) => notesApi.createTag(data),
  });

  registerIdMutation<string>(queryClient, {
    key: notesMutationKeys.deleteTag,
    invalidatePrefix: notesKeys.tags(),
    mutationFn: (id) => notesApi.deleteTag(id),
    optimistic: (id) => removeFromLists(queryClient, notesKeys.tags(), id),
  });
}

export function useNotes(params: NoteListParams = {}) {
  return useQuery({
    queryKey: notesKeys.list(params),
    queryFn: ({ signal }) => notesApi.list(params, signal),
    ...cache("standard"),
    ...keepPrevious(),
  });
}

export function useNote(id: string | null) {
  return useQuery({
    queryKey: id ? notesKeys.note(id) : ["notes", "note", "idle"],
    queryFn: ({ signal }) =>
      id ? notesApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

export function useNoteTags() {
  return useQuery({
    queryKey: notesKeys.tags(),
    queryFn: ({ signal }) => notesApi.listTags(signal),
    ...cache("static"),
  });
}

export function useCreateNote() {
  return useMutation<Note, Error, CreateNoteInput>({
    mutationKey: notesMutationKeys.create,
  });
}

export function useUpdateNote() {
  return useMutation<Note, Error, { id: string; data: UpdateNoteInput }>({
    mutationKey: notesMutationKeys.update,
  });
}

export function useDeleteNote() {
  return useMutation<void, Error, string>({
    mutationKey: notesMutationKeys.remove,
  });
}

export function useTogglePin() {
  return useMutation<unknown, Error, string>({
    mutationKey: notesMutationKeys.togglePin,
  });
}

export function useToggleArchive() {
  return useMutation<unknown, Error, string>({
    mutationKey: notesMutationKeys.toggleArchive,
  });
}

export function useRestoreNote() {
  return useMutation<unknown, Error, string>({
    mutationKey: notesMutationKeys.restore,
  });
}

export function useDuplicateNote() {
  return useMutation<unknown, Error, string>({
    mutationKey: notesMutationKeys.duplicate,
  });
}

export function useCreateTag() {
  return useMutation<unknown, Error, { name: string; color?: string }>({
    mutationKey: notesMutationKeys.createTag,
  });
}

export function useDeleteTag() {
  return useMutation<unknown, Error, string>({
    mutationKey: notesMutationKeys.deleteTag,
  });
}

/** Kept for callers that still want a manual refresh of every note query. */
export function useInvalidateNotes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: notesKeys.all });
}
