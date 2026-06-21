import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { goalsApi } from "./api";
import type {
  CreateGoalInput,
  CreateMilestoneInput,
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

export function useGoals(params: { status?: string; type?: string } = {}) {
  return useQuery({
    queryKey: goalsKeys.list(params),
    queryFn: ({ signal }) => goalsApi.list(params, signal),
    staleTime: 30_000,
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
    staleTime: 30_000,
  });
}

function useInvalidateGoals() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: goalsKeys.all });
  };
}

export function useCreateGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: (data: CreateGoalInput) => goalsApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGoalInput }) =>
      goalsApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: (id: string) => goalsApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useCreateMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      goalId,
      data,
    }: {
      goalId: string;
      data: CreateMilestoneInput;
    }) => goalsApi.createMilestone(goalId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: goalsKeys.milestones(variables.goalId),
      });
    },
  });
}

export function useUpdateMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      goalId,
      milestoneId,
      data,
    }: {
      goalId: string;
      milestoneId: string;
      data: UpdateMilestoneInput;
    }) => goalsApi.updateMilestone(goalId, milestoneId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: goalsKeys.milestones(variables.goalId),
      });
    },
  });
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      goalId,
      milestoneId,
    }: {
      goalId: string;
      milestoneId: string;
    }) => goalsApi.deleteMilestone(goalId, milestoneId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: goalsKeys.milestones(variables.goalId),
      });
    },
  });
}
