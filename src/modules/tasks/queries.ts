import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { tasksApi } from "./api";
import type {
  CreateTaskInput,
  TaskListParams,
  TaskVisibleStatus,
  UpdateTaskInput,
} from "./types";

export const tasksKeys = {
  all: ["tasks"] as const,
  list: (params: TaskListParams) => [...tasksKeys.all, "list", params] as const,
  task: (id: string) => [...tasksKeys.all, "task", id] as const,
};

export function useTasks(params: TaskListParams = {}) {
  return useQuery({
    queryKey: tasksKeys.list(params),
    queryFn: ({ signal }) => tasksApi.list(params, signal),
    staleTime: 30_000,
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: id ? tasksKeys.task(id) : ["tasks", "task", "idle"],
    queryFn: ({ signal }) =>
      id ? tasksApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    staleTime: 30_000,
  });
}

function useInvalidateTasks() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: tasksKeys.all });
  };
}

export function useCreateTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: (data: CreateTaskInput) => tasksApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskInput }) =>
      tasksApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useToggleTaskStatus() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskVisibleStatus }) =>
      tasksApi.toggleStatus(id, status),
    onSuccess: invalidate,
  });
}

export function useDeleteTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: invalidate,
  });
}
