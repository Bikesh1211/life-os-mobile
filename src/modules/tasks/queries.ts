import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query";

import {
  entityMutationKeys,
  registerEntityMutations,
  registerIdMutation,
} from "@/core/offline/entity-mutations";
import { updateInLists } from "@/core/offline/optimistic";
import { cache, keepPrevious } from "@/core/query/cache-policy";

import { tasksApi } from "./api";
import type {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskVisibleStatus,
  UpdateTaskInput,
} from "./types";

export const tasksKeys = {
  all: ["tasks"] as const,
  list: (params: TaskListParams) => [...tasksKeys.all, "list", params] as const,
  task: (id: string) => [...tasksKeys.all, "task", id] as const,
};

/** Only these caches hold `Task[]`; the domain root also covers single records. */
const tasksListPrefix = [...tasksKeys.all, "list"] as const;

export const tasksMutationKeys = {
  ...entityMutationKeys("tasks"),
  toggleStatus: ["tasks", "toggle-status"] as const,
};

/** Shape of a task before the server has seen it. */
function draftTask(input: CreateTaskInput, tempId: string): Task {
  const now = new Date().toISOString();
  return {
    id: tempId,
    userId: "",
    projectId: null,
    parentId: null,
    title: input.title,
    description: input.description ?? null,
    descriptionJson: null,
    status: input.status ?? "todo",
    priority: input.priority ?? "p3",
    dueDate: input.dueDate ?? null,
    startDate: null,
    estimatedMinutes: null,
    actualMinutes: null,
    recurrence: "none",
    recurrenceEndDate: null,
    order: 0,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

export function registerTaskMutations(queryClient: QueryClient): void {
  registerEntityMutations<Task, CreateTaskInput, UpdateTaskInput>(queryClient, {
    domain: "tasks",
    // Only `["tasks","list",…]` holds Task arrays; the root also covers
    // `["tasks","task",id]`, a single record.
    patchPrefix: tasksListPrefix,
    invalidatePrefix: tasksKeys.all,
    api: {
      create: (input) => tasksApi.create(input),
      update: (id, data) => tasksApi.update(id, data),
      remove: (id) => tasksApi.remove(id),
    },
    draft: draftTask,
  });

  registerIdMutation<{ id: string; status: TaskVisibleStatus }>(queryClient, {
    key: tasksMutationKeys.toggleStatus,
    invalidatePrefix: tasksKeys.all,
    mutationFn: ({ id, status }) => tasksApi.toggleStatus(id, status),
    optimistic: ({ id, status }) =>
      updateInLists<Task>(queryClient, tasksListPrefix, id, {
        status,
        completedAt: status === "done" ? new Date().toISOString() : null,
      }),
  });
}

export function useTasks(params: TaskListParams = {}) {
  return useQuery({
    queryKey: tasksKeys.list(params),
    queryFn: ({ signal }) => tasksApi.list(params, signal),
    ...cache("standard"),
    // Filter and search changes keep the current rows on screen instead of
    // collapsing the list to a spinner on every keystroke.
    ...keepPrevious(),
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: id ? tasksKeys.task(id) : ["tasks", "task", "idle"],
    queryFn: ({ signal }) =>
      id ? tasksApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

export function useCreateTask() {
  return useMutation<Task, Error, CreateTaskInput>({
    mutationKey: tasksMutationKeys.create,
  });
}

export function useUpdateTask() {
  return useMutation<Task, Error, { id: string; data: UpdateTaskInput }>({
    mutationKey: tasksMutationKeys.update,
  });
}

export function useToggleTaskStatus() {
  return useMutation<Task, Error, { id: string; status: TaskVisibleStatus }>({
    mutationKey: tasksMutationKeys.toggleStatus,
  });
}

export function useDeleteTask() {
  return useMutation<void, Error, string>({
    mutationKey: tasksMutationKeys.remove,
  });
}
