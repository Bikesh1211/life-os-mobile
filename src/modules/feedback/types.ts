export const FEEDBACK_CATEGORIES = [
  "bug",
  "feature",
  "idea",
  "complaint",
  "praise",
  "general",
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export type FeedbackEntry = {
  id: string;
  userId: string;
  category: FeedbackCategory;
  message: string;
  isAnonymous: boolean;
  pageUrl: string | null;
  userAgent: string | null;
  readAt: string | null;
  createdAt: string;
};

export type SubmitFeedbackInput = {
  category: FeedbackCategory;
  message: string;
  isAnonymous: boolean;
  pageUrl?: string;
};
