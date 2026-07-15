import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { notesApi } from "./api";
import type {
  CreateNoteInput,
  NoteListParams,
  UpdateNoteInput,
} from "./types";

export const notesKeys = {
  all: ["notes"] as const,
  list: (params: NoteListParams) => [...notesKeys.all, "list", params] as const,
  note: (id: string) => [...notesKeys.all, "note", id] as const,
  tags: () => [...notesKeys.all, "tags"] as const,
};

export function useNotes(params: NoteListParams = {}) {
  return useQuery({
    queryKey: notesKeys.list(params),
    queryFn: ({ signal }) => notesApi.list(params, signal),
    staleTime: 30_000,
  });
}

export function useNote(id: string | null) {
  return useQuery({
    queryKey: id ? notesKeys.note(id) : ["notes", "note", "idle"],
    queryFn: ({ signal }) =>
      id ? notesApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    staleTime: 30_000,
  });
}

function useInvalidateNotes() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: notesKeys.all });
  };
}

export function useCreateNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (data: CreateNoteInput) => notesApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateNoteInput }) =>
      notesApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (id: string) => notesApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useTogglePin() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (id: string) => notesApi.togglePin(id),
    onSuccess: invalidate,
  });
}

export function useToggleArchive() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (id: string) => notesApi.toggleArchive(id),
    onSuccess: invalidate,
  });
}

export function useRestoreNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (id: string) => notesApi.restore(id),
    onSuccess: invalidate,
  });
}

export function useDuplicateNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (id: string) => notesApi.duplicate(id),
    onSuccess: invalidate,
  });
}

export function useNoteTags() {
  return useQuery({
    queryKey: notesKeys.tags(),
    queryFn: ({ signal }) => notesApi.listTags(signal),
    staleTime: 60_000,
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; color?: string }) =>
      notesApi.createTag(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesKeys.tags() });
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notesApi.deleteTag(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesKeys.tags() });
    },
  });
}
