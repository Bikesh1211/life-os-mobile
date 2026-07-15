import { z } from "zod";

export const NOTE_CATEGORIES = [
  "personal",
  "work",
  "study",
  "ideas",
  "journal",
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

export const NOTE_STATUSES = ["draft", "published", "archived"] as const;
export type NoteStatus = (typeof NOTE_STATUSES)[number];

export const NOTE_PRIORITIES = ["low", "medium", "high"] as const;
export type NotePriority = (typeof NOTE_PRIORITIES)[number];

export const NOTE_COLORS = [
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "blue",
  "darkblue",
  "purple",
  "pink",
  "brown",
  "gray",
] as const;

export type NoteColor = (typeof NOTE_COLORS)[number];

export type Note = {
  id: string;
  userId: string;
  title: string;
  content: string | null;
  contentJson: unknown | null;
  excerpt: string | null;
  coverImage: string | null;
  category: NoteCategory;
  tags: string[];
  isPinned: boolean;
  status: NoteStatus;
  folderId: string | null;
  reminderDate: string | null;
  priority: NotePriority;
  color: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type NoteTag = {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
};

export type NoteListParams = {
  search?: string;
  category?: NoteCategory;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CreateNoteInput = {
  title?: string;
  content?: string;
  category?: NoteCategory;
};

export type UpdateNoteInput = Partial<CreateNoteInput>;

export const NoteCategorySchema = z.enum(NOTE_CATEGORIES);
