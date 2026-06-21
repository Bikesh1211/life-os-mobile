import { z } from "zod";

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export type KnowledgeEntry = {
  id: string;
  userId: string;
  title: string;
  subject: string;
  subcategory: string | null;
  dateLearned: string;
  summary: string | null;
  detailedNotes: string | null;
  keyTakeaways: string | null;
  examples: string | null;
  resources: string | null;
  tags: string[];
  difficultyLevel: Difficulty;
  learningSource: string | null;
  resourceUrl: string | null;
  masteryLevel: number;
  confidenceScore: number;
  timeSpent: number | null;
  reviewStatus: string;
  lastReviewedAt: string | null;
  nextActions: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type KnowledgeListParams = {
  query?: string;
  sortBy?: "newest" | "oldest" | "most_reviewed";
  limit?: number;
  offset?: number;
};

export type CreateKnowledgeInput = {
  title: string;
  subject: string;
  dateLearned: string;
  summary?: string;
  detailedNotes?: string;
  difficultyLevel?: Difficulty;
};

export type UpdateKnowledgeInput = Partial<CreateKnowledgeInput>;

export const DifficultySchema = z.enum(DIFFICULTIES);
