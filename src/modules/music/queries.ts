import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { musicApi } from "./api";

export const musicKeys = {
  all: ["music"] as const,
  dashboard: () => [...musicKeys.all, "dashboard"] as const,
  search: (q: string) => [...musicKeys.all, "search", q] as const,
  explore: () => [...musicKeys.all, "explore"] as const,
  onThisDay: () => [...musicKeys.all, "on-this-day"] as const,
  recap: () => [...musicKeys.all, "recap"] as const,
  tracks: () => [...musicKeys.all, "tracks"] as const,
  albums: () => [...musicKeys.all, "albums"] as const,
  artists: () => [...musicKeys.all, "artists"] as const,
  memories: () => [...musicKeys.all, "memories"] as const,
  journal: () => [...musicKeys.all, "journal"] as const,
  mood: () => [...musicKeys.all, "mood"] as const,
  favorites: () => [...musicKeys.all, "favorites"] as const,
  ratings: () => [...musicKeys.all, "ratings"] as const,
  collections: () => [...musicKeys.all, "collections"] as const,
  history: (limit?: number) => [...musicKeys.all, "history", limit ?? null] as const,
  library: () => [...musicKeys.all, "library"] as const,
  notes: () => [...musicKeys.all, "notes"] as const,
  goals: () => [...musicKeys.all, "goals"] as const,
  statistics: () => [...musicKeys.all, "statistics"] as const,
};

function useInvalidateMusic() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: musicKeys.all });
}

export function useMusicDashboard() {
  return useQuery({
    queryKey: musicKeys.dashboard(),
    queryFn: ({ signal }) => musicApi.dashboard(signal),
    ...cache("standard"),
  });
}

export function useMusicSearch(query: string) {
  return useQuery({
    queryKey: musicKeys.search(query),
    queryFn: ({ signal }) => musicApi.search(query, signal),
    enabled: query.length >= 2,
    ...cache("reference"),
  });
}

export function useMusicExplore() {
  return useQuery({
    queryKey: musicKeys.explore(),
    queryFn: ({ signal }) => musicApi.explore(signal),
    ...cache("reference"),
  });
}

export function useMusicOnThisDay() {
  return useQuery({
    queryKey: musicKeys.onThisDay(),
    queryFn: ({ signal }) => musicApi.onThisDay(signal),
    ...cache("reference"),
  });
}

export function useMusicRecap() {
  return useQuery({
    queryKey: musicKeys.recap(),
    queryFn: ({ signal }) => musicApi.recap(signal),
    ...cache("reference"),
  });
}

export function useMusicTracks() {
  return useQuery({
    queryKey: musicKeys.tracks(),
    queryFn: ({ signal }) => musicApi.listTracks(signal),
    ...cache("standard"),
  });
}

export function useMusicAlbums() {
  return useQuery({
    queryKey: musicKeys.albums(),
    queryFn: ({ signal }) => musicApi.listAlbums(signal),
    ...cache("standard"),
  });
}

export function useMusicArtists() {
  return useQuery({
    queryKey: musicKeys.artists(),
    queryFn: ({ signal }) => musicApi.listArtists(signal),
    ...cache("standard"),
  });
}

export function useMusicMemories() {
  return useQuery({
    queryKey: musicKeys.memories(),
    queryFn: ({ signal }) => musicApi.listMemories(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicMemory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createMemory(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicMemory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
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

export function useMusicJournal() {
  return useQuery({
    queryKey: musicKeys.journal(),
    queryFn: ({ signal }) => musicApi.listJournal(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicJournal() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createJournal(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicJournal() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      musicApi.updateJournal(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicJournal() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteJournal(id),
    onSuccess: invalidate,
  });
}

export function useMusicMood() {
  return useQuery({
    queryKey: musicKeys.mood(),
    queryFn: ({ signal }) => musicApi.listMood(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicMood() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createMood(data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicMood() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteMood(id),
    onSuccess: invalidate,
  });
}

export function useMusicFavorites() {
  return useQuery({
    queryKey: musicKeys.favorites(),
    queryFn: ({ signal }) => musicApi.listFavorites(signal),
    ...cache("standard"),
  });
}

export function useAddMusicFavorite() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: { entityType: string; entityId: string }) =>
      musicApi.addFavorite(data),
    onSuccess: invalidate,
  });
}

export function useRemoveMusicFavorite() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.removeFavorite(id),
    onSuccess: invalidate,
  });
}

export function useMusicRatings() {
  return useQuery({
    queryKey: musicKeys.ratings(),
    queryFn: ({ signal }) => musicApi.listRatings(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicRating() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createRating(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicRating() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      musicApi.updateRating(id, data),
    onSuccess: invalidate,
  });
}

export function useRemoveMusicRating() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.removeRating(id),
    onSuccess: invalidate,
  });
}

export function useMusicCollections() {
  return useQuery({
    queryKey: musicKeys.collections(),
    queryFn: ({ signal }) => musicApi.listCollections(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicCollection() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createCollection(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicCollection() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      musicApi.updateCollection(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicCollection() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteCollection(id),
    onSuccess: invalidate,
  });
}

export function useAddMusicCollectionItem() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.addCollectionItem(data),
    onSuccess: invalidate,
  });
}

export function useRemoveMusicCollectionItem() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.removeCollectionItem(id),
    onSuccess: invalidate,
  });
}

export function useMusicHistory(limit?: number) {
  return useQuery({
    queryKey: musicKeys.history(limit),
    queryFn: ({ signal }) => musicApi.listHistory(limit, signal),
    ...cache("standard"),
  });
}

export function useCreateMusicHistory() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createHistory(data),
    onSuccess: invalidate,
  });
}

export function useMusicLibrary() {
  return useQuery({
    queryKey: musicKeys.library(),
    queryFn: ({ signal }) => musicApi.listLibrary(signal),
    ...cache("standard"),
  });
}

export function useAddMusicLibrary() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (trackId: string) => musicApi.addToLibrary(trackId),
    onSuccess: invalidate,
  });
}

export function useRemoveMusicLibrary() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (trackId: string) => musicApi.removeFromLibrary(trackId),
    onSuccess: invalidate,
  });
}

export function useMusicNotes() {
  return useQuery({
    queryKey: musicKeys.notes(),
    queryFn: ({ signal }) => musicApi.listNotes(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicNote() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createNote(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMusicNote() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      musicApi.updateNote(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicNote() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteNote(id),
    onSuccess: invalidate,
  });
}

export function useMusicGoals() {
  return useQuery({
    queryKey: musicKeys.goals(),
    queryFn: ({ signal }) => musicApi.listGoals(signal),
    ...cache("standard"),
  });
}

export function useCreateMusicGoal() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (data: unknown) => musicApi.createGoal(data),
    onSuccess: invalidate,
  });
}

export function useDeleteMusicGoal() {
  const invalidate = useInvalidateMusic();
  return useMutation({
    mutationFn: (id: string) => musicApi.deleteGoal(id),
    onSuccess: invalidate,
  });
}

export function useMusicStatistics() {
  return useQuery({
    queryKey: musicKeys.statistics(),
    queryFn: ({ signal }) => musicApi.statistics(signal),
    ...cache("reference"),
  });
}
