import { createApiClient, qs } from "@/core/api/client";

import type {
  AchievementWithState,
  BadgeWithState,
  Challenge,
  GamificationProfile,
  SyncResult,
  XpTransaction,
} from "./types";

const request = createApiClient("gamification");

export const gamificationApi = {
  profile: (signal?: AbortSignal) =>
    request<GamificationProfile>("/api/gamification/profile", { signal }),

  achievements: (signal?: AbortSignal) =>
    request<AchievementWithState[]>("/api/gamification/achievements", { signal }),

  badges: (signal?: AbortSignal) =>
    request<BadgeWithState[]>("/api/gamification/badges", { signal }),

  challenges: (signal?: AbortSignal) =>
    request<Challenge[]>("/api/gamification/challenges", { signal }),

  history: (limit = 100, signal?: AbortSignal) =>
    request<XpTransaction[]>(`/api/gamification/history${qs({ limit })}`, {
      signal,
    }),

  /** Recomputes XP, levels and unlocks from the other modules' data. */
  sync: () => request<SyncResult>("/api/gamification/sync", { method: "POST" }),
};
