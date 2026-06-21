import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  ListeningHistoryEntry,
  LibraryEntry,
  MoodEntry,
  MusicAlbum,
  MusicArtist,
  MusicCollection,
  MusicCollectionItem,
  MusicDashboardResponse,
  MusicFavorite,
  MusicGoalConfig,
  MusicJournalEntry,
  MusicMemory,
  MusicNote,
  MusicRating,
  MusicSearchResult,
  MusicTrack,
  OnThisDayMusicEntry,
  RecapResponse,
} from "./types";

export class MusicApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "MusicApiError";
  }
}

function describeNetworkError(err: unknown): MusicApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new MusicApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new MusicApiError(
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
    throw new MusicApiError(text || res.statusText, res.status);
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

export const musicApi = {
  dashboard: (signal?: AbortSignal) =>
    request<MusicDashboardResponse>(`/api/music/dashboard`, { signal }),

  search: (
    query: string,
    signal?: AbortSignal,
  ) =>
    request<MusicSearchResult>(`/api/music/search${qs({ q: query })}`, {
      signal,
    }),

  explore: (signal?: AbortSignal) =>
    request<{ tracks: MusicTrack[]; albums: MusicAlbum[]; artists: MusicArtist[] }>(
      `/api/music/explore`,
      { signal },
    ),

  onThisDay: (signal?: AbortSignal) =>
    request<{ entries: OnThisDayMusicEntry[] }>(`/api/music/on-this-day`, {
      signal,
    }),

  recap: (signal?: AbortSignal) =>
    request<RecapResponse>(`/api/music/recap`, { signal }),

  listTracks: (signal?: AbortSignal) =>
    request<MusicTrack[]>(`/api/music/tracks`, { signal }),

  listAlbums: (signal?: AbortSignal) =>
    request<MusicAlbum[]>(`/api/music/albums`, { signal }),

  listArtists: (signal?: AbortSignal) =>
    request<MusicArtist[]>(`/api/music/artists`, { signal }),

  listMemories: (signal?: AbortSignal) =>
    request<MusicMemory[]>(`/api/music/memories`, { signal }),

  createMemory: (data: unknown) =>
    request<MusicMemory>(`/api/music/memories`, {
      method: "POST",
      body: data,
    }),

  updateMemory: (id: string, data: unknown) =>
    request<MusicMemory>(`/api/music/memories/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteMemory: (id: string) =>
    request<void>(`/api/music/memories/${id}`, { method: "DELETE" }),

  listJournal: (signal?: AbortSignal) =>
    request<MusicJournalEntry[]>(`/api/music/journal`, { signal }),

  createJournal: (data: unknown) =>
    request<MusicJournalEntry>(`/api/music/journal`, {
      method: "POST",
      body: data,
    }),

  updateJournal: (id: string, data: unknown) =>
    request<MusicJournalEntry>(`/api/music/journal/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteJournal: (id: string) =>
    request<void>(`/api/music/journal/${id}`, { method: "DELETE" }),

  listMood: (signal?: AbortSignal) =>
    request<MoodEntry[]>(`/api/music/mood`, { signal }),

  createMood: (data: unknown) =>
    request<MoodEntry>(`/api/music/mood`, {
      method: "POST",
      body: data,
    }),

  deleteMood: (id: string) =>
    request<void>(`/api/music/mood/${id}`, { method: "DELETE" }),

  listFavorites: (signal?: AbortSignal) =>
    request<MusicFavorite[]>(`/api/music/favorites`, { signal }),

  addFavorite: (data: { entityType: string; entityId: string }) =>
    request<MusicFavorite>(`/api/music/favorites`, {
      method: "POST",
      body: data,
    }),

  removeFavorite: (id: string) =>
    request<void>(`/api/music/favorites/${id}`, { method: "DELETE" }),

  listRatings: (signal?: AbortSignal) =>
    request<MusicRating[]>(`/api/music/ratings`, { signal }),

  createRating: (data: unknown) =>
    request<MusicRating>(`/api/music/ratings`, {
      method: "POST",
      body: data,
    }),

  updateRating: (id: string, data: unknown) =>
    request<MusicRating>(`/api/music/ratings/${id}`, {
      method: "PATCH",
      body: data,
    }),

  removeRating: (id: string) =>
    request<void>(`/api/music/ratings/${id}`, { method: "DELETE" }),

  listCollections: (signal?: AbortSignal) =>
    request<MusicCollection[]>(`/api/music/collections`, { signal }),

  createCollection: (data: unknown) =>
    request<MusicCollection>(`/api/music/collections`, {
      method: "POST",
      body: data,
    }),

  updateCollection: (id: string, data: unknown) =>
    request<MusicCollection>(`/api/music/collections/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteCollection: (id: string) =>
    request<void>(`/api/music/collections/${id}`, {
      method: "DELETE",
    }),

  addCollectionItem: (data: unknown) =>
    request<MusicCollectionItem>(`/api/music/collections`, {
      method: "POST",
      body: data,
    }),

  removeCollectionItem: (id: string) =>
    request<void>(`/api/music/collections/items/${id}`, {
      method: "DELETE",
    }),

  listHistory: (limit?: number, signal?: AbortSignal) =>
    request<ListeningHistoryEntry[]>(
      `/api/music/history${qs({ limit })}`,
      { signal },
    ),

  createHistory: (data: unknown) =>
    request<ListeningHistoryEntry>(`/api/music/history`, {
      method: "POST",
      body: data,
    }),

  listLibrary: (signal?: AbortSignal) =>
    request<LibraryEntry[]>(`/api/music/library`, { signal }),

  addToLibrary: (trackId: string) =>
    request<LibraryEntry>(`/api/music/library`, {
      method: "POST",
      body: { trackId },
    }),

  removeFromLibrary: (trackId: string) =>
    request<void>(`/api/music/library/${trackId}`, {
      method: "DELETE",
    }),

  listNotes: (signal?: AbortSignal) =>
    request<MusicNote[]>(`/api/music/notes`, { signal }),

  createNote: (data: unknown) =>
    request<MusicNote>(`/api/music/notes`, {
      method: "POST",
      body: data,
    }),

  updateNote: (id: string, data: unknown) =>
    request<MusicNote>(`/api/music/notes/${id}`, {
      method: "PATCH",
      body: data,
    }),

  deleteNote: (id: string) =>
    request<void>(`/api/music/notes/${id}`, { method: "DELETE" }),

  listGoals: (signal?: AbortSignal) =>
    request<MusicGoalConfig[]>(`/api/music/goals`, { signal }),

  createGoal: (data: unknown) =>
    request<MusicGoalConfig>(`/api/music/goals`, {
      method: "POST",
      body: data,
    }),

  deleteGoal: (id: string) =>
    request<void>(`/api/music/goals/${id}`, { method: "DELETE" }),

  statistics: (signal?: AbortSignal) =>
    request<Record<string, unknown>>(`/api/music/analytics`, { signal }),
};
