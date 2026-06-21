export type LevelInfo = {
  level: number;
  totalXp: number;
  currentXp: number;
  xpForNext: number;
  progress: number;
};

export type ProfileMetrics = {
  currentStreak: number;
  longestStreak: number;
  consistencyScore: number;
};

export type AchievementItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
};

export type BadgeItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  xpReward: number;
  unlocked: boolean;
};

export type HabitStats = {
  totalHabits: number;
  completionRate: number;
  totalCompletions: number;
  currentStreak: number;
} | null;

export type RoutineStats = {
  routineCount: number;
  completionRate: number;
  totalCompleted: number;
  consistencyScore: number;
} | null;

export type TaskStats = {
  total: number;
  done: number;
  todo: number;
  inProgress: number;
} | null;

export type GoalStats = {
  total: number;
  active: number;
  completed: number;
};

export type ProfileUser = {
  fullName: string | null;
  email: string | null;
  imageUrl: string | null;
  createdAt: Date | null;
};

export type GamificationStats = {
  levelInfo: LevelInfo;
  metrics: ProfileMetrics;
  achievements: AchievementItem[];
  badges: BadgeItem[];
};

export type ProfileData = {
  user: ProfileUser;
  gamification: GamificationStats;
  habits: HabitStats;
  routines: RoutineStats;
  tasks: TaskStats;
  goals: GoalStats;
};

export type ActivityEvent = {
  id: string;
  eventType:
    | "habit_completed"
    | "task_completed"
    | "routine_completed"
    | "achievement_bonus"
    | "badge_bonus"
    | "challenge_completed";
  title: string;
  description?: string;
  xpAwarded: number;
  createdAt: Date;
};

export type Insight = {
  type: "positive" | "negative" | "info";
  message: string;
};
