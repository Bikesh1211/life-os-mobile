import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { moviesApi } from "./api";

export const moviesKeys = {
  all: ["movies"] as const,
  dashboard: () => [...moviesKeys.all, "dashboard"] as const,
  search: (q: string, type: string) =>
    [...moviesKeys.all, "search", q, type] as const,
  explore: () => [...moviesKeys.all, "explore"] as const,
  onThisDay: () => [...moviesKeys.all, "on-this-day"] as const,
  media: () => [...moviesKeys.all, "media"] as const,
  mediaItem: (id: string) =>
    [...moviesKeys.all, "media-item", id] as const,
  people: () => [...moviesKeys.all, "people"] as const,
  person: (id: string) => [...moviesKeys.all, "person", id] as const,
  memories: (limit?: number) =>
    [...moviesKeys.all, "memories", limit ?? null] as const,
  favorites: () => [...moviesKeys.all, "favorites"] as const,
  watchlist: () => [...moviesKeys.all, "watchlist"] as const,
  ratings: () => [...moviesKeys.all, "ratings"] as const,
  quotes: () => [...moviesKeys.all, "quotes"] as const,
  collections: () => [...moviesKeys.all, "collections"] as const,
  collectionItems: (id: string) =>
    [...moviesKeys.all, "collection-items", id] as const,
  statistics: () => [...moviesKeys.all, "statistics"] as const,
};

function useInvalidateMovies() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: moviesKeys.all });
}

export function useMoviesDashboard() {
  return useQuery({
    queryKey: moviesKeys.dashboard(),
    queryFn: ({ signal }) => moviesApi.dashboard(signal),
    ...cache("standard"),
  });
}

export function useMoviesSearch(query: string, type: "all" | "movie" | "tv" | "person" = "all") {
  return useQuery({
    queryKey: moviesKeys.search(query, type),
    queryFn: ({ signal }) => moviesApi.search(query, type, signal),
    enabled: query.length >= 2,
    ...cache("reference"),
  });
}

export function useMoviesExplore() {
  return useQuery({
    queryKey: moviesKeys.explore(),
    queryFn: ({ signal }) => moviesApi.explore(signal),
    ...cache("reference"),
  });
}

export function useMoviesOnThisDay() {
  return useQuery({
    queryKey: moviesKeys.onThisDay(),
    queryFn: ({ signal }) => moviesApi.onThisDay(signal),
    ...cache("reference"),
  });
}

export function useMoviesMediaList() {
  return useQuery({
    queryKey: moviesKeys.media(),
    queryFn: ({ signal }) => moviesApi.listMedia(signal),
    ...cache("standard"),
  });
}

export function useMoviesMedia(id: string) {
  return useQuery({
    queryKey: moviesKeys.mediaItem(id),
    queryFn: ({ signal }) => moviesApi.getMedia(id, signal),
    enabled: !!id,
    ...cache("standard"),
  });
}

export function useMoviesPeople() {
  return useQuery({
    queryKey: moviesKeys.people(),
    queryFn: ({ signal }) => moviesApi.listPeople(signal),
    ...cache("standard"),
  });
}

export function useMoviesPerson(id: string) {
  return useQuery({
    queryKey: moviesKeys.person(id),
    queryFn: ({ signal }) => moviesApi.getPerson(id, signal),
    enabled: !!id,
    ...cache("standard"),
  });
}

export function useMoviesMemories(limit?: number) {
  return useQuery({
    queryKey: moviesKeys.memories(limit),
    queryFn: ({ signal }) => moviesApi.listMemories(limit, signal),
    ...cache("standard"),
  });
}

export function useCreateMemory() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.createMemory(data),
    onSuccess: invalidate,
  });
}

export function useUpdateMemory() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      moviesApi.updateMemory(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteMemory() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteMemory(id),
    onSuccess: invalidate,
  });
}

export function useMoviesFavorites() {
  return useQuery({
    queryKey: moviesKeys.favorites(),
    queryFn: ({ signal }) => moviesApi.listFavorites(signal),
    ...cache("standard"),
  });
}

export function useAddFavorite() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: { mediaId: string; personalNotes?: string; rewatchCount?: number }) =>
      moviesApi.addFavorite(data),
    onSuccess: invalidate,
  });
}

export function useUpdateFavorite() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { personalNotes?: string; rewatchCount?: number } }) =>
      moviesApi.updateFavorite(id, data),
    onSuccess: invalidate,
  });
}

export function useRemoveFavorite() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (mediaId: string) => moviesApi.removeFavorite(mediaId),
    onSuccess: invalidate,
  });
}

export function useMoviesWatchlist() {
  return useQuery({
    queryKey: moviesKeys.watchlist(),
    queryFn: ({ signal }) => moviesApi.listWatchlist(signal),
    ...cache("standard"),
  });
}

export function useAddWatchlist() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.addWatchlist(data),
    onSuccess: invalidate,
  });
}

export function useUpdateWatchlist() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      moviesApi.updateWatchlist(id, data),
    onSuccess: invalidate,
  });
}

export function useRemoveWatchlist() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (id: string) => moviesApi.removeWatchlist(id),
    onSuccess: invalidate,
  });
}

export function useMoviesRatings() {
  return useQuery({
    queryKey: moviesKeys.ratings(),
    queryFn: ({ signal }) => moviesApi.listRatings(signal),
    ...cache("standard"),
  });
}

export function useAddRating() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.addRating(data),
    onSuccess: invalidate,
  });
}

export function useUpdateRating() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      moviesApi.updateRating(id, data),
    onSuccess: invalidate,
  });
}

export function useRemoveRating() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (id: string) => moviesApi.removeRating(id),
    onSuccess: invalidate,
  });
}

export function useMoviesQuotes() {
  return useQuery({
    queryKey: moviesKeys.quotes(),
    queryFn: ({ signal }) => moviesApi.listQuotes(signal),
    ...cache("standard"),
  });
}

export function useCreateQuote() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.createQuote(data),
    onSuccess: invalidate,
  });
}

export function useUpdateQuote() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      moviesApi.updateQuote(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteQuote() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteQuote(id),
    onSuccess: invalidate,
  });
}

export function useMoviesCollections() {
  return useQuery({
    queryKey: moviesKeys.collections(),
    queryFn: ({ signal }) => moviesApi.listCollections(signal),
    ...cache("standard"),
  });
}

export function useCreateCollection() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.createCollection(data),
    onSuccess: invalidate,
  });
}

export function useUpdateCollection() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      moviesApi.updateCollection(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteCollection() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteCollection(id),
    onSuccess: invalidate,
  });
}

export function useCollectionItems(collectionId: string | null) {
  return useQuery({
    queryKey: moviesKeys.collectionItems(collectionId ?? ""),
    queryFn: ({ signal }) =>
      collectionId ? moviesApi.listCollectionItems(collectionId, signal) : Promise.resolve([]),
    enabled: !!collectionId,
    ...cache("standard"),
  });
}

export function useAddCollectionItem() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: (data: unknown) => moviesApi.addCollectionItem(data),
    onSuccess: invalidate,
  });
}

export function useRemoveCollectionItem() {
  const invalidate = useInvalidateMovies();
  return useMutation({
    mutationFn: ({ collectionId, mediaId }: { collectionId: string; mediaId: string }) =>
      moviesApi.removeCollectionItem(collectionId, mediaId),
    onSuccess: invalidate,
  });
}

export function useMoviesStatistics() {
  return useQuery({
    queryKey: moviesKeys.statistics(),
    queryFn: ({ signal }) => moviesApi.statistics(signal),
    ...cache("reference"),
  });
}
