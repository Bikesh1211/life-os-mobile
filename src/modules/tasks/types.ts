import { z } from "zod";

export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "done",
  "cancelled",
  "archived",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_VISIBLE_STATUSES = ["todo", "in_progress", "done"] as const;
export type TaskVisibleStatus = (typeof TASK_VISIBLE_STATUSES)[number];

export const TASK_PRIORITIES = ["p1", "p2", "p3", "p4", "p5"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_RECURRENCES = [
  "none",
  "daily",
  "weekdays",
  "weekly",
  "monthly",
  "yearly",
] as const;

export type TaskRecurrence = (typeof TASK_RECURRENCES)[number];

export type Task = {
  id: string;
  userId: string;
  projectId: string | null;
  parentId: string | null;
  title: string;
  description: string | null;
  descriptionJson: unknown | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  startDate: string | null;
  estimatedMinutes: number | null;
  actualMinutes: number | null;
  recurrence: TaskRecurrence;
  recurrenceEndDate: string | null;
  order: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type TaskListParams = {
  status?: TaskVisibleStatus;
  priority?: TaskPriority;
  search?: string;
  sortBy?: "createdAt" | "dueDate" | "priority" | "title" | "order";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskVisibleStatus;
  priority?: TaskPriority;
  dueDate?: string;
};

export type UpdateTaskInput = Partial<CreateTaskInput>;

export const TaskStatusSchema = z.enum(TASK_STATUSES);
export const TaskPrioritySchema = z.enum(TASK_PRIORITIES);
