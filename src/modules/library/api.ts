import { createApiClient } from "@/core/api/client";

/**
 * The library's reads.
 *
 * Five sources owned by four other modules, and not one of them belongs to the
 * library — which is exactly why this layer is thin and read-only. The library
 * shows writing; the modules own it.
 *
 * The web build reads those five tables directly on the server. The phone has
 * no database, so it asks the same records of the endpoints that already serve
 * them, and does the assembly in `build.ts` — the same adapters, moved from the
 * server to the client. Publishing a journal entry still puts it on a shelf,
 * and there is still nothing to keep in step.
 *
 * Every field is optional here on purpose. These are five endpoints belonging
 * to five modules that evolve on their own schedule, and an adapter that throws
 * because a column was renamed would take the whole reading room down with it.
 */

const request = createApiClient("library");

export interface JournalRow {
  id: string;
  title: string;
  content?: string | null;
  tags?: string[] | null;
  mood?: string | null;
  eventDate?: string | null;
  isPinned?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface BookRow {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  bookType?: string | null;
  genre?: string | null;
  coverUrl?: string | null;
  bannerUrl?: string | null;
  tags?: string[] | null;
  keywords?: string[] | null;
  status?: string | null;
  wordCount?: number | null;
  chapterCount?: number | null;
  targetWordCount?: number | null;
  targetChapterCount?: number | null;
  publishAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ChapterRow {
  id: string;
  bookId: string;
  title: string;
  /** ProseMirror JSON, or markdown, depending on how it was written. */
  content?: unknown;
  order?: number | null;
}

export interface KnowledgeRow {
  id: string;
  title: string;
  summary?: string | null;
  detailedNotes?: string | null;
  keyTakeaways?: string | null;
  examples?: string | null;
  nextActions?: string | null;
  resources?: string | null;
  subject?: string | null;
  subcategory?: string | null;
  tags?: string[] | null;
  dateLearned?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface NoteRow {
  id: string;
  title: string;
  content?: string | null;
  excerpt?: string | null;
  category?: string | null;
  coverImage?: string | null;
  tags?: string[] | null;
  status?: string | null;
  isPinned?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface TravelJournalRow {
  id: string;
  title: string;
  content?: string | null;
  story?: string | null;
  favoriteMoment?: string | null;
  lessonsLearned?: string | null;
  foodTried?: string | null;
  peopleMet?: string | null;
  wouldDoAgain?: string | null;
  location?: string | null;
  mood?: string | null;
  coverImage?: string | null;
  date?: string | null;
  tripId?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface LibraryRows {
  journal: JournalRow[];
  books: BookRow[];
  knowledge: KnowledgeRow[];
  notes: NoteRow[];
  travel: TravelJournalRow[];
}

/**
 * A list endpoint that may answer with a bare array or with an envelope.
 *
 * The five modules were written over a long stretch and do not agree on this.
 * Sorting it out once here is better than five call sites each guessing, and
 * far better than a reading room that is empty because one module answers
 * `{ items: [...] }`.
 */
function listOf<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    for (const key of ["items", "data", "results", "entries", "notes", "books"]) {
      const value = (payload as Record<string, unknown>)[key];
      if (Array.isArray(value)) return value as T[];
    }
  }
  return [];
}

/** One source, fetched defensively: a shelf that fails is empty, not fatal. */
async function shelf<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  try {
    return listOf<T>(await request<unknown>(path, { signal }));
  } catch {
    /* A module that is down takes its own shelf with it and nothing else. The
       reading room with seven shelves is a better answer than an error page. */
    return [];
  }
}

export const libraryApi = {
  /** Everything the library shows, in one pass. */
  rows: async (signal?: AbortSignal): Promise<LibraryRows> => {
    const [journal, books, knowledge, notes, travel] = await Promise.all([
      shelf<JournalRow>("/api/journal?limit=500", signal),
      shelf<BookRow>("/api/books?limit=200", signal),
      shelf<KnowledgeRow>("/api/knowledge?limit=500", signal),
      shelf<NoteRow>("/api/notes?limit=500", signal),
      shelf<TravelJournalRow>("/api/travel/journals", signal),
    ]);
    return { journal, books, knowledge, notes, travel };
  },

  /**
   * A book's chapters, fetched only when one is opened.
   *
   * The server build reads every chapter of every book up front because it is
   * one query against a table it already has open. Doing that from a phone
   * would be one request per book on the way into a screen that shows covers,
   * so the chapters arrive when a book does.
   */
  chapters: (bookId: string, signal?: AbortSignal) =>
    shelf<ChapterRow>(`/api/books/${bookId}/chapters`, signal),
};
