import dayjs from "dayjs";

export function todayISODate(): string {
  return dayjs().format("YYYY-MM-DD");
}

export function isCompletedOn(
  completions: { completedDate: string }[],
  date: string,
): boolean {
  return completions.some((c) => c.completedDate === date);
}

export type CompletionMap = Record<string, { id: string; completedDate: string }[]>;
