import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query";

import {
  entityMutationKeys,
  registerEntityMutations,
  registerIdMutation,
} from "@/core/offline/entity-mutations";
import { patchLists } from "@/core/offline/optimistic";
import { cache, keepPrevious } from "@/core/query/cache-policy";

import { goalsApi } from "./api";
import type {
  CreateGoalInput,
  CreateMilestoneInput,
  Goal,
  Milestone,
  UpdateGoalInput,
  UpdateMilestoneInput,
} from "./types";

export const goalsKeys = {
  all: ["goals"] as const,
  list: (params: { status?: string; type?: string }) =>
    [...goalsKeys.all, "list", params] as const,
  goal: (id: string) => [...goalsKeys.all, "goal", id] as const,
  milestones: (goalId: string) =>
    [...goalsKeys.all, "milestones", goalId] as const,
};

/** Only these caches hold `Goal[]`; the domain root also covers milestones. */
const goalsListPrefix = [...goalsKeys.all, "list"] as const;

export const goalsMutationKeys = {
  ...entityMutationKeys("goals"),
  createMilestone: ["goals", "create-milestone"] as const,
  updateMilestone: ["goals", "update-milestone"] as const,
  deleteMilestone: ["goals", "delete-milestone"] as const,
};

function draftGoal(input: CreateGoalInput, tempId: string): Goal {
  const now = new Date().toISOString();
  return {
    id: tempId,
    userId: "",
    title: input.title,
    description: input.description ?? null,
    type: input.type ?? "short-term",
    status: input.status ?? "draft",
    progress: input.progress ?? 0,
    deadline: input.deadline ?? null,
    category: input.category ?? null,
    startDate: null,
    completionDate: null,
    linkedEntityType: null,
    linkedEntityId: null,
    aiSuggested: false,
    reward: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

export function registerGoalMutations(queryClient: QueryClient): void {
  registerEntityMutations<Goal, CreateGoalInput, UpdateGoalInput>(queryClient, {
    domain: "goals",
    // Narrow: `["goals"]` also covers `["goals","milestones",id]`, which is
    // an array of Milestones — a draft Goal must never be spliced into it.
    patchPrefix: goalsListPrefix,
    invalidatePrefix: goalsKeys.all,
    api: {
      create: (input) => goalsApi.create(input),
      update: (id, data) => goalsApi.update(id, data),
      remove: (id) => goalsApi.remove(id),
    },
    draft: draftGoal,
  });

  registerIdMutation<{ goalId: string; data: CreateMilestoneInput }>(
    queryClient,
    {
      key: goalsMutationKeys.createMilestone,
      invalidatePrefix: goalsKeys.all,
      mutationFn: ({ goalId, data }) => goalsApi.createMilestone(goalId, data),
    },
  );

  registerIdMutation<{
    goalId: string;
    milestoneId: string;
    data: UpdateMilestoneInput;
  }>(queryClient, {
    key: goalsMutationKeys.updateMilestone,
    invalidatePrefix: goalsKeys.all,
    mutationFn: ({ goalId, milestoneId, data }) =>
      goalsApi.updateMilestone(goalId, milestoneId, data),
    // Ticking a milestone is the one action here worth showing instantly.
    optimistic: ({ goalId, milestoneId, data }) =>
      patchLists<Milestone>(queryClient, goalsKeys.milestones(goalId), (items) =>
        items.map((m) => (m.id === milestoneId ? { ...m, ...data } : m)),
      ),
  });

  registerIdMutation<{ goalId: string; milestoneId: string }>(queryClient, {
    key: goalsMutationKeys.deleteMilestone,
    invalidatePrefix: goalsKeys.all,
    mutationFn: ({ goalId, milestoneId }) =>
      goalsApi.deleteMilestone(goalId, milestoneId),
    optimistic: ({ goalId, milestoneId }) =>
      patchLists<Milestone>(queryClient, goalsKeys.milestones(goalId), (items) =>
        items.filter((m) => m.id !== milestoneId),
      ),
  });
}

export function useGoals(params: { status?: string; type?: string } = {}) {
  return useQuery({
    queryKey: goalsKeys.list(params),
    queryFn: ({ signal }) => goalsApi.list(params, signal),
    ...cache("standard"),
    ...keepPrevious(),
  });
}

export function useGoalMilestones(goalId: string | null) {
  return useQuery({
    queryKey: goalId
      ? goalsKeys.milestones(goalId)
      : ["goals", "milestones", "idle"],
    queryFn: ({ signal }) =>
      goalId ? goalsApi.listMilestones(goalId, signal) : Promise.resolve([]),
    enabled: goalId !== null,
    ...cache("standard"),
  });
}

export function useCreateGoal() {
  return useMutation<Goal, Error, CreateGoalInput>({
    mutationKey: goalsMutationKeys.create,
  });
}

export function useUpdateGoal() {
  return useMutation<Goal, Error, { id: string; data: UpdateGoalInput }>({
    mutationKey: goalsMutationKeys.update,
  });
}

export function useDeleteGoal() {
  return useMutation<void, Error, string>({
    mutationKey: goalsMutationKeys.remove,
  });
}

export function useCreateMilestone() {
  return useMutation<unknown, Error, { goalId: string; data: CreateMilestoneInput }>({
    mutationKey: goalsMutationKeys.createMilestone,
  });
}

export function useUpdateMilestone() {
  return useMutation<
    unknown,
    Error,
    { goalId: string; milestoneId: string; data: UpdateMilestoneInput }
  >({
    mutationKey: goalsMutationKeys.updateMilestone,
  });
}

export function useDeleteMilestone() {
  return useMutation<unknown, Error, { goalId: string; milestoneId: string }>({
    mutationKey: goalsMutationKeys.deleteMilestone,
  });
}
