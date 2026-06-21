import type { TaskPriority, TaskStatus, TaskVisibleStatus } from "./types";

export const STATUS_NAMES: Record<TaskVisibleStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

export const STATUS_COLORS: Record<TaskVisibleStatus, string> = {
  todo: "#3b82f6",
  in_progress: "#f97316",
  done: "#22c55e",
};

export const STATUS_ORDER: TaskVisibleStatus[] = ["todo", "in_progress", "done"];

export const ALL_STATUSES_FILTER: "all" = "all";

export const PRIORITY_NAMES: Record<TaskPriority, string> = {
  p1: "Urgent",
  p2: "High",
  p3: "Medium",
  p4: "Low",
  p5: "None",
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  p1: "#ef4444",
  p2: "#f97316",
  p3: "#eab308",
  p4: "#3b82f6",
  p5: "#9ca3af",
};

export const PRIORITY_ORDER: TaskPriority[] = ["p1", "p2", "p3", "p4", "p5"];

export const TASK_STATUS_PRIORITY_HIDDEN: TaskStatus[] = ["cancelled", "archived"];
