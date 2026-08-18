import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { gamificationApi } from "./api";

export const gamificationKeys = {
  all: ["gamification"] as const,
  profile: () => [...gamificationKeys.all, "profile"] as const,
  achievements: () => [...gamificationKeys.all, "achievements"] as const,
  badges: () => [...gamificationKeys.all, "badges"] as const,
  challenges: () => [...gamificationKeys.all, "challenges"] as const,
  history: (limit: number) =>
    [...gamificationKeys.all, "history", limit] as const,
};

export function useGamificationProfile() {
  return useQuery({
    queryKey: gamificationKeys.profile(),
    queryFn: ({ signal }) => gamificationApi.profile(signal),
    ...cache("standard"),
  });
}

export function useAchievements() {
  return useQuery({
    queryKey: gamificationKeys.achievements(),
    queryFn: ({ signal }) => gamificationApi.achievements(signal),
    ...cache("standard"),
  });
}

export function useBadges() {
  return useQuery({
    queryKey: gamificationKeys.badges(),
    queryFn: ({ signal }) => gamificationApi.badges(signal),
    ...cache("standard"),
  });
}

export function useChallenges() {
  return useQuery({
    queryKey: gamificationKeys.challenges(),
    queryFn: ({ signal }) => gamificationApi.challenges(signal),
    ...cache("standard"),
  });
}

export function useXpHistory(limit = 100) {
  return useQuery({
    queryKey: gamificationKeys.history(limit),
    queryFn: ({ signal }) => gamificationApi.history(limit, signal),
    ...cache("standard"),
  });
}

export function useGamificationSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => gamificationApi.sync(),
    // A sync can move XP, levels, streaks and unlocks all at once.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: gamificationKeys.all }),
  });
}
