import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { habitsApi } from "./api";
import type {
  CreateCompletionInput,
  CreateHabitInput,
  UpdateHabitInput,
} from "./types";

export const habitsKeys = {
  all: ["habits"] as const,
  list: () => [...habitsKeys.all, "list"] as const,
  habit: (id: string) => [...habitsKeys.all, "habit", id] as const,
  completions: (habitId: string) =>
    [...habitsKeys.all, "completions", habitId] as const,
};

export function useHabits() {
  return useQuery({
    queryKey: habitsKeys.list(),
    queryFn: ({ signal }) => habitsApi.list(signal),
    staleTime: 30_000,
  });
}

export function useHabitCompletions(habitId: string | null) {
  return useQuery({
    queryKey: habitId
      ? habitsKeys.completions(habitId)
      : ["habits", "completions", "idle"],
    queryFn: ({ signal }) =>
      habitId
        ? habitsApi.listCompletions(habitId, signal)
        : Promise.resolve([]),
    enabled: habitId !== null,
    staleTime: 30_000,
  });
}

function useInvalidateHabits() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: habitsKeys.all });
  };
}

export function useCreateHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: (data: CreateHabitInput) => habitsApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateHabitInput }) =>
      habitsApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: (id: string) => habitsApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useCompleteHabitToday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, completedDate }: { habitId: string; completedDate: string }) =>
      habitsApi.createCompletion(habitId, { completedDate }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: habitsKeys.completions(variables.habitId),
      });
    },
  });
}

export function useUncompleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      completionId,
    }: {
      habitId: string;
      completionId: string;
    }) => habitsApi.deleteCompletion(habitId, completionId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: habitsKeys.completions(variables.habitId),
      });
    },
  });
}

export type CreateCompletionPayload = CreateCompletionInput;
