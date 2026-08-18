import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query";

import {
  entityMutationKeys,
  registerEntityMutations,
  registerIdMutation,
} from "@/core/offline/entity-mutations";
import { createTempId, patchLists } from "@/core/offline/optimistic";
import { cache } from "@/core/query/cache-policy";

import { habitsApi } from "./api";
import type {
  CreateCompletionInput,
  CreateHabitInput,
  Habit,
  HabitCompletion,
  UpdateHabitInput,
} from "./types";

export const habitsKeys = {
  all: ["habits"] as const,
  list: () => [...habitsKeys.all, "list"] as const,
  habit: (id: string) => [...habitsKeys.all, "habit", id] as const,
  completions: (habitId: string) =>
    [...habitsKeys.all, "completions", habitId] as const,
};

export const habitsMutationKeys = {
  ...entityMutationKeys("habits"),
  complete: ["habits", "complete"] as const,
  uncomplete: ["habits", "uncomplete"] as const,
};

function draftHabit(input: CreateHabitInput, tempId: string): Habit {
  const now = new Date().toISOString();
  return {
    id: tempId,
    userId: "",
    title: input.title,
    description: input.description ?? null,
    category: input.category ?? null,
    frequency: input.frequency ?? "daily",
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

export function registerHabitMutations(queryClient: QueryClient): void {
  registerEntityMutations<Habit, CreateHabitInput, UpdateHabitInput>(
    queryClient,
    {
      domain: "habits",
      // Narrow: `["habits"]` also covers `["habits","completions",id]`,
      // an array of HabitCompletions.
      patchPrefix: habitsKeys.list(),
      invalidatePrefix: habitsKeys.all,
      api: {
        create: (input) => habitsApi.create(input),
        update: (id, data) => habitsApi.update(id, data),
        remove: (id) => habitsApi.remove(id),
      },
      draft: draftHabit,
    },
  );

  // Ticking a habit is the app's most-repeated action — it must feel instant
  // and must survive being done offline on the way to work.
  registerIdMutation<{ habitId: string; completedDate: string }>(queryClient, {
    key: habitsMutationKeys.complete,
    invalidatePrefix: habitsKeys.all,
    mutationFn: ({ habitId, completedDate }) =>
      habitsApi.createCompletion(habitId, { completedDate }),
    optimistic: ({ habitId, completedDate }) =>
      patchLists<HabitCompletion>(
        queryClient,
        habitsKeys.completions(habitId),
        (items) =>
          items.some((c) => c.completedDate === completedDate)
            ? items
            : [
                {
                  id: createTempId(),
                  habitId,
                  userId: "",
                  completedDate,
                  note: null,
                  createdAt: new Date().toISOString(),
                },
                ...items,
              ],
      ),
  });

  registerIdMutation<{ habitId: string; completionId: string }>(queryClient, {
    key: habitsMutationKeys.uncomplete,
    invalidatePrefix: habitsKeys.all,
    mutationFn: ({ habitId, completionId }) =>
      habitsApi.deleteCompletion(habitId, completionId),
    optimistic: ({ habitId, completionId }) =>
      patchLists<HabitCompletion>(
        queryClient,
        habitsKeys.completions(habitId),
        (items) => items.filter((c) => c.id !== completionId),
      ),
  });
}

export function useHabits() {
  return useQuery({
    queryKey: habitsKeys.list(),
    queryFn: ({ signal }) => habitsApi.list(signal),
    ...cache("standard"),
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
    ...cache("standard"),
  });
}

export function useCreateHabit() {
  return useMutation<Habit, Error, CreateHabitInput>({
    mutationKey: habitsMutationKeys.create,
  });
}

export function useUpdateHabit() {
  return useMutation<Habit, Error, { id: string; data: UpdateHabitInput }>({
    mutationKey: habitsMutationKeys.update,
  });
}

export function useDeleteHabit() {
  return useMutation<void, Error, string>({
    mutationKey: habitsMutationKeys.remove,
  });
}

export function useCompleteHabitToday() {
  return useMutation<unknown, Error, { habitId: string; completedDate: string }>(
    { mutationKey: habitsMutationKeys.complete },
  );
}

export function useUncompleteHabit() {
  return useMutation<unknown, Error, { habitId: string; completionId: string }>({
    mutationKey: habitsMutationKeys.uncomplete,
  });
}

export type CreateCompletionPayload = CreateCompletionInput;
