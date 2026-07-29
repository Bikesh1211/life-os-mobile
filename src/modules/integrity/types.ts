export const COMMITMENT_STATUSES = [
  "pending",
  "in_progress",
  "completed_unverified",
  "completed_verified",
  "failed",
  "missed",
  "cancelled",
] as const;
export type CommitmentStatus = (typeof COMMITMENT_STATUSES)[number];

export const DIFFICULTIES = ["easy", "medium", "hard", "extreme"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const REPEAT_RULES = ["none", "daily", "weekly", "monthly"] as const;
export type RepeatRule = (typeof REPEAT_RULES)[number];

export const COMMITMENT_CATEGORIES = [
  "personal",
  "career",
  "health",
  "finance",
  "relationships",
  "education",
  "creative",
  "other",
] as const;
export type CommitmentCategory = (typeof COMMITMENT_CATEGORIES)[number];

export const EVENT_TYPES = [
  "created",
  "started",
  "progress_updated",
  "evidence_uploaded",
  "completed",
  "failed",
  "missed",
  "cancelled",
  "reminder_sent",
  "milestone_reached",
] as const;
export type CommitmentEventType = (typeof EVENT_TYPES)[number];

export type Commitment = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: CommitmentCategory | null;
  priority: Priority;
  difficulty: Difficulty;
  estimatedTime: number | null;
  dueDate: string | null;
  dueTime: string | null;
  startDate: string | null;
  tags: string[] | null;
  color: string | null;
  icon: string | null;
  evidenceRequired: boolean;
  location: string | null;
  repeatRule: RepeatRule;
  reminderMinutesBefore: number | null;
  linkedEntityType: string | null;
  linkedEntityId: string | null;
  cancellationReason: string | null;
  status: CommitmentStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type CommitmentEvent = {
  id: string;
  commitmentId: string;
  eventType: CommitmentEventType;
  /** Parsed by the API before it reaches us. */
  metadata: Record<string, unknown> | null;
  timestamp: string;
  commitment: Commitment | null;
};

export type IntegrityDashboard = {
  counts: Record<string, number>;
  total: number;
  active: number;
  completed: number;
  failed: number;
  cancelled: number;
  promiseRatio: number;
  todayCommitments: number;
  upcomingDeadlines: Commitment[];
  integrityScore: number;
  currentStreak: number;
  longestStreak: number;
  recentEvents: CommitmentEvent[];
};

export type Insight = {
  type: "positive" | "negative" | "info";
  message: string;
};

export type IntegrityAnalytics = {
  totalCreated: number;
  totalCompleted: number;
  totalFailed: number;
  totalCancelled: number;
  integrityScore: number;
  currentStreak: number;
  longestStreak: number;
  promiseRatio: number;
  failureRate: number;
  completedBeforeDeadline: number;
  avgCompletionTimeHours: number;
  categoryDistribution: Record<string, number>;
  difficultyDistribution: {
    difficulty: Difficulty;
    count: number;
    completed: number;
  }[];
  dayOfWeekDistribution: Record<string, { total: number; completed: number }>;
  insights?: Insight[];
};

export type CommitmentListParams = {
  status?: CommitmentStatus;
  category?: CommitmentCategory;
  difficulty?: Difficulty;
  priority?: Priority;
};

export type CreateCommitmentInput = {
  title: string;
  description?: string;
  category?: CommitmentCategory;
  priority?: Priority;
  difficulty?: Difficulty;
  estimatedTime?: number;
  dueDate?: string | null;
  dueTime?: string;
  startDate?: string | null;
  tags?: string[];
  evidenceRequired?: boolean;
  location?: string;
  repeatRule?: RepeatRule;
  reminderMinutesBefore?: number;
};

export type UpdateCommitmentInput = Partial<CreateCommitmentInput> & {
  status?: CommitmentStatus;
  cancellationReason?: string;
};

export type CommitmentFormValues = {
  title: string;
  description: string;
  category: CommitmentCategory | null;
  priority: Priority;
  difficulty: Difficulty;
  dueDate: string | null;
  location: string;
  repeatRule: RepeatRule;
  evidenceRequired: boolean;
};

export type IntegrityTab = "dashboard" | "review" | "timeline" | "analytics";

// ── Discipline ──
// The web's /discipline page is a second view over the same commitments data,
// adding a daily accountability journal and a level ladder.

export const EXCUSE_TAGS = [
  "overslept",
  "procrastinated",
  "social-media",
  "gaming",
  "netflix",
  "poor-planning",
  "low-energy",
  "unexpected-work",
  "illness",
  "family-commitment",
  "weather",
  "forgot",
  "other",
] as const;
export type ExcuseTag = (typeof EXCUSE_TAGS)[number];

export type DailyCheckin = {
  id?: string;
  date?: string;
  accomplishments?: string | null;
  excuses?: string | null;
  distractions?: string | null;
  proudOf?: string | null;
  improvement?: string | null;
  excuseTags?: ExcuseTag[] | null;
};

export type CheckinInput = {
  date: string;
  accomplishments?: string;
  excuses?: string;
  distractions?: string;
  proudOf?: string;
  improvement?: string;
  excuseTags?: ExcuseTag[];
};

export type DisciplineDashboard = {
  disciplineScore: number;
  subScores: Record<string, number>;
  currentStreak: number;
  longestStreak: number;
  daysConsistent: number;
  missedCommitments: number;
  weeklyRating: number;
  monthlyImprovement: number;
  level: number;
  levelTitle: string;
  commitmentRate: number;
  isAllCompleted: boolean;
  todayCheckin: DailyCheckin | null;
  upcomingDeadlines: Commitment[];
  recentEvents: CommitmentEvent[];
};

export type ExcuseTagCount = { tag: string; count: number };

export type DisciplineTab =
  | "dashboard"
  | "commitments"
  | "timeline"
  | "analytics"
  | "levels";
