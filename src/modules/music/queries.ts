import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { musicApi } from "./api";
import type {
  CreateMusicMemoryInput,
  MusicMemoryListParams,
  UpdateMusicMemoryInput,
} from "./types";

export const musicKeys = {
  all: ["music"] as const,
  memories: () => [...musicKeys.all, "memories"] as const,
  memoryList: (params: MusicMemoryListParams) =>
    [...musicKeys.memories(), "list", params] as const,
  memory: (id: string) => [...musicKeys.memories(), "entry", id] as const,
};

export function useMusicMemories(params: MusicMemoryListParams = {}) {
  return useQuery({
    queryKey: musicKeys.memoryList(params),
    queryFn: ({ signal }) => musicApi.listMemories(params, signal),
    staleTime: 30_000,
  });
}

export function useMusicMemory(id: string | null) {
  return useQuery({
    queryKey: id ? musicKeys.memory(id) : ["music", "memory", "idle"],
    queryFn: ({ signal }) =>
      id ? musicApi.getMemory(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    staleTime: 30_000,
  });
}

function useInvalidateMusic() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: musicKeys.all });
  };
}

export function useCreateMusicMemory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: CreateMusicMemoryInput) =>
      musicApi.createMemory(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicMemory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMusicMemoryInput }) =>
      musicApi.updateMemory(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicMemory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteMemory(id),
    onSuccess: invalidate,
  });
}
