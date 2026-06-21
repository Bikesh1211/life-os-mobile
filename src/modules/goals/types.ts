export const GOAL_STATUSES = [
  "draft",
  "active",
  "completed",
  "cancelled",
] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const GOAL_TYPES = ["short-term", "long-term"] as const;
export type GoalType = (typeof GOAL_TYPES)[number];

export const GOAL_CATEGORIES = [
  "personal",
  "career",
  "education",
  "health",
  "finance",
  "relationships",
  "business",
  "creative",
] as const;
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];

export type Goal = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  type: GoalType;
  status: GoalStatus;
  progress: number;
  deadline: string | null;
  category: GoalCategory | null;
  startDate: string | null;
  completionDate: string | null;
  linkedEntityType: string | null;
  linkedEntityId: string | null;
  aiSuggested: boolean;
  reward: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type Milestone = {
  id: string;
  goalId: string;
  title: string;
  completed: boolean;
  order: number;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GoalListParams = {
  status?: GoalStatus;
  type?: GoalType;
};

export type CreateGoalInput = {
  title: string;
  description?: string;
  type?: GoalType;
  status?: GoalStatus;
  progress?: number;
  deadline?: string;
  category?: GoalCategory;
};

export type UpdateGoalInput = Partial<CreateGoalInput>;

export type CreateMilestoneInput = {
  title: string;
};

export type UpdateMilestoneInput = {
  title?: string;
  completed?: boolean;
};
