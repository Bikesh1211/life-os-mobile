import { createApiClient, qs } from "@/core/api/client";

import type {
  DashboardResponse,
  MovieCollection,
  MovieCollectionItem,
  MovieFavorite,
  MovieMedia,
  MovieMemory,
  MoviePerson,
  MovieQuote,
  MovieRating,
  OnThisDayEntry,
  SearchResult,
  WatchlistItem,
} from "./types";

const request = createApiClient("movies");

export const moviesApi = {
  dashboard: (signal?: AbortSignal) =>
    request<DashboardResponse>(`/api/movies/dashboard`, { signal }),

  search: (
    query: string,
    type: "all" | "movie" | "tv" | "person" = "all",
    signal?: AbortSignal,
  ) =>
    request<SearchResult>(`/api/movies/search${qs({ q: query, type })}`, {
      signal,
    }),

  explore: (signal?: AbortSignal) =>
    request<{ results: MovieMedia[] }>(`/api/movies/explore`, { signal }),

  onThisDay: (signal?: AbortSignal) =>
    request<{ entries: OnThisDayEntry[] }>(`/api/movies/on-this-day`, {
      signal,
    }),

  listMedia: (signal?: AbortSignal) =>
    request<MovieMedia[]>(`/api/movies/media`, { signal }),

  getMedia: (id: string, signal?: AbortSignal) =>
    request<MovieMedia>(`/api/movies/media/${id}`, { signal }),

  listPeople: (signal?: AbortSignal) =>
    request<MoviePerson[]>(`/api/movies/people`, { signal }),

  getPerson: (id: string, signal?: AbortSignal) =>
    request<MoviePerson>(`/api/movies/people/${id}`, { signal }),

  listMemories: (limit?: number, signal?: AbortSignal) =>
    request<MovieMemory[]>(
      `/api/movies/memories${qs({ limit })}`,
      { signal },
    ),

  createMemory: (data: unknown) =>
    request<MovieMemory>(`/api/movies/memories`, {
      method: "POST",
      body: data,
    }),

  updateMemory: (id: string, data: unknown) =>
    request<MovieMemory>(`/api/movies/memories/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteMemory: (id: string) =>
    request<void>(`/api/movies/memories/${id}`, { method: "DELETE" }),

  listFavorites: (signal?: AbortSignal) =>
    request<MovieFavorite[]>(`/api/movies/favorites`, { signal }),

  addFavorite: (data: { mediaId: string; personalNotes?: string; rewatchCount?: number }) =>
    request<MovieFavorite>(`/api/movies/favorites`, {
      method: "POST",
      body: data,
    }),

  updateFavorite: (id: string, data: { personalNotes?: string; rewatchCount?: number }) =>
    request<MovieFavorite>(`/api/movies/favorites/${id}`, {
      method: "PATCH",
      body: data,
    }),

  removeFavorite: (mediaId: string) =>
    request<void>(`/api/movies/favorites/${mediaId}`, {
      method: "DELETE",
    }),

  listWatchlist: (signal?: AbortSignal) =>
    request<WatchlistItem[]>(`/api/movies/watchlist`, { signal }),

  addWatchlist: (data: unknown) =>
    request<WatchlistItem>(`/api/movies/watchlist`, {
      method: "POST",
      body: data,
    }),

  updateWatchlist: (id: string, data: unknown) =>
    request<WatchlistItem>(`/api/movies/watchlist/${id}`, {
      method: "PATCH",
      body: data,
    }),

  removeWatchlist: (id: string) =>
    request<void>(`/api/movies/watchlist/${id}`, {
      method: "DELETE",
    }),

  listRatings: (signal?: AbortSignal) =>
    request<MovieRating[]>(`/api/movies/ratings`, { signal }),

  addRating: (data: unknown) =>
    request<MovieRating>(`/api/movies/ratings`, {
      method: "POST",
      body: data,
    }),

  updateRating: (id: string, data: unknown) =>
    request<MovieRating>(`/api/movies/ratings/${id}`, {
      method: "PATCH",
      body: data,
    }),

  removeRating: (id: string) =>
    request<void>(`/api/movies/ratings/${id}`, { method: "DELETE" }),

  listQuotes: (signal?: AbortSignal) =>
    request<MovieQuote[]>(`/api/movies/quotes`, { signal }),

  createQuote: (data: unknown) =>
    request<MovieQuote>(`/api/movies/quotes`, {
      method: "POST",
      body: data,
    }),

  updateQuote: (id: string, data: unknown) =>
    request<MovieQuote>(`/api/movies/quotes/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteQuote: (id: string) =>
    request<void>(`/api/movies/quotes/${id}`, { method: "DELETE" }),

  listCollections: (signal?: AbortSignal) =>
    request<MovieCollection[]>(`/api/movies/collections`, { signal }),

  createCollection: (data: unknown) =>
    request<MovieCollection>(`/api/movies/collections`, {
      method: "POST",
      body: data,
    }),

  updateCollection: (id: string, data: unknown) =>
    request<MovieCollection>(`/api/movies/collections/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteCollection: (id: string) =>
    request<void>(`/api/movies/collections/${id}`, {
      method: "DELETE",
    }),

  listCollectionItems: (
    collectionId: string,
    signal?: AbortSignal,
  ) =>
    request<MovieCollectionItem[]>(
      `/api/movies/collections/${collectionId}`,
      { signal },
    ),

  addCollectionItem: (data: unknown) =>
    request<MovieCollectionItem>(`/api/movies/collections`, {
      method: "POST",
      body: data,
    }),

  removeCollectionItem: (collectionId: string, mediaId: string) =>
    request<void>(
      `/api/movies/collections/${collectionId}/${encodeURIComponent(mediaId)}`,
      { method: "DELETE" },
    ),

  statistics: (signal?: AbortSignal) =>
    request<Record<string, unknown>>(`/api/movies/statistics`, { signal }),
};
