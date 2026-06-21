import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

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

export class MoviesApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "MoviesApiError";
  }
}

function describeNetworkError(err: unknown): MoviesApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new MoviesApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new MoviesApiError(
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
    throw new MoviesApiError(text || res.statusText, res.status);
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
