export const CHALLENGE_TYPES = ["daily", "weekly", "monthly"] as const;
export type ChallengeType = (typeof CHALLENGE_TYPES)[number];

export const BADGE_CATEGORIES = [
  "streaks",
  "habits",
  "tasks",
  "routines",
  "general",
  "integrity",
  "grooming",
] as const;
export type BadgeCategory = (typeof BADGE_CATEGORIES)[number];

export type CriteriaType =
  | "habit_count"
  | "task_count"
  | "routine_count"
  | "level_reached"
  | "streak_days"
  | "challenge_completed"
  | "commitment_count"
  | "integrity_score"
  | "grooming_completions";

export type LevelInfo = {
  level: number;
  currentXp: number;
  xpForNext: number;
  /** 0–100 toward the next level. */
  progress: number;
  totalXp: number;
};

export type UserMetrics = {
  id: string;
  userId: string;
  totalXp: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
  consistencyScore: number;
  lastSyncedAt: string | null;
  updatedAt: string;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  criteriaType: CriteriaType;
  criteriaValue: number;
  createdAt: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  xpReward: number;
  criteriaType: CriteriaType;
  criteriaValue: number;
  createdAt: string;
};

export type Challenge = {
  id: string;
  name: string;
  description: string;
  challengeType: ChallengeType;
  criteriaType: CriteriaType;
  criteriaValue: number;
  xpReward: number;
  badgeId: string | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  createdAt: string;
  progress: number;
  isCompleted: boolean;
  completedAt: string | null;
};

/** `/achievements` and `/badges` return the catalogue with unlock state joined on. */
export type AchievementWithState = Achievement & {
  unlocked: boolean;
  unlockedAt: string | null;
};

export type BadgeWithState = Badge & {
  unlocked: boolean;
  unlockedAt: string | null;
};

export type UnlockedRef = {
  id: string;
  userId: string;
  achievementId?: string;
  badgeId?: string;
  unlockedAt: string;
};

export type XpTransaction = {
  id: string;
  userId: string;
  eventType: string;
  eventSource: string;
  xpAmount: number;
  description: string;
  createdAt: string;
};

/**
 * `/profile` returns the catalogue plus the raw join rows, so unlock state is
 * matched by id rather than carried on each item.
 */
export type GamificationProfile = {
  metrics: UserMetrics | null;
  levelInfo: LevelInfo;
  achievements: {
    all: Achievement[];
    unlocked: UnlockedRef[];
    locked: Achievement[];
  };
  badges: {
    all: Badge[];
    unlocked: UnlockedRef[];
    locked: Badge[];
  };
  challenges: Challenge[];
};

export type SyncResult = {
  metrics: UserMetrics | null;
  levelInfo: LevelInfo;
  unlockedAchievements: Achievement[];
  unlockedBadges: Badge[];
  updatedChallenges: {
    challenge: Challenge;
    progress: number;
    completed: boolean;
  }[];
};

export type GamificationTab =
  | "overview"
  | "achievements"
  | "badges"
  | "challenges"
  | "history";
