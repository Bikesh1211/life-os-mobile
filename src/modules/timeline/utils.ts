import dayjs from "dayjs";

import type { DurationBreakdown, TimelineEvent } from "./types";

export type PrimaryUnit = {
  value: number;
  unit: string;
  label: "Since" | "Remaining";
};

export function computeDuration(
  eventDate: Date | string,
): DurationBreakdown {
  const now = dayjs();
  const target = dayjs(eventDate);
  const isPast = target.isBefore(now);

  const [start, end] = isPast ? [target, now] : [now, target];

  const years = end.diff(start, "year");
  const months = end.diff(start.add(years, "year"), "month");
  const weeks = end.diff(
    start.add(years, "year").add(months, "month"),
    "week",
  );
  const totalDays = end.diff(start, "day");
  const days = end.diff(
    start.add(years, "year").add(months, "month").add(weeks, "week"),
    "day",
  );
  const hours = end.diff(
    start
      .add(years, "year")
      .add(months, "month")
      .add(weeks, "week")
      .add(days, "day"),
    "hour",
  );
  const minutes = end.diff(
    start
      .add(years, "year")
      .add(months, "month")
      .add(weeks, "week")
      .add(days, "day")
      .add(hours, "hour"),
    "minute",
  );

  return {
    years,
    months,
    weeks,
    days,
    hours,
    minutes,
    totalDays,
    isPast,
  };
}

export function getPrimaryUnit(duration: DurationBreakdown): PrimaryUnit {
  if (duration.years > 0) {
    return {
      value: duration.years,
      unit: duration.years === 1 ? "year" : "years",
      label: duration.isPast ? "Since" : "Remaining",
    };
  }
  if (duration.months > 0) {
    return {
      value: duration.months,
      unit: duration.months === 1 ? "month" : "months",
      label: duration.isPast ? "Since" : "Remaining",
    };
  }
  if (duration.weeks > 0) {
    return {
      value: duration.weeks,
      unit: duration.weeks === 1 ? "week" : "weeks",
      label: duration.isPast ? "Since" : "Remaining",
    };
  }
  if (duration.days > 0) {
    return {
      value: duration.days,
      unit: duration.days === 1 ? "day" : "days",
      label: duration.isPast ? "Since" : "Remaining",
    };
  }
  if (duration.hours > 0) {
    return {
      value: duration.hours,
      unit: duration.hours === 1 ? "hour" : "hours",
      label: duration.isPast ? "Since" : "Remaining",
    };
  }
  return {
    value: duration.minutes,
    unit: duration.minutes === 1 ? "minute" : "minutes",
    label: duration.isPast ? "Since" : "Remaining",
  };
}

export function computeNextOccurrence(
  eventDate: Date | string,
  recurrence: string,
): Date | null {
  if (recurrence === "none") return new Date(eventDate);

  const now = dayjs();
  const date = dayjs(eventDate);

  if (date.isAfter(now)) return date.toDate();

  let current = date;
  const maxIterations = 1000;
  let iterations = 0;

  while (current.isBefore(now) && iterations < maxIterations) {
    switch (recurrence) {
      case "daily":
        current = current.add(1, "day");
        break;
      case "weekly":
        current = current.add(1, "week");
        break;
      case "monthly":
        current = current.add(1, "month");
        break;
      case "yearly":
        current = current.add(1, "year");
        break;
      default:
        return null;
    }
    iterations++;
  }

  return current.toDate();
}

export function withComputedDuration<T extends Pick<TimelineEvent, "eventDate" | "recurrence">>(
  event: T,
): T & {
  duration: DurationBreakdown;
  nextOccurrence: string | null;
} {
  const recurrence = event.recurrence;
  const effectiveDate =
    recurrence !== "none"
      ? computeNextOccurrence(event.eventDate, recurrence) ?? new Date(event.eventDate)
      : new Date(event.eventDate);

  const duration = computeDuration(effectiveDate);
  const nextOccurrence =
    recurrence !== "none" ? effectiveDate.toISOString() : null;

  return {
    ...event,
    duration,
    nextOccurrence,
  };
}

export function inferCategory(title: string): string {
  const lower = title.toLowerCase();
  if (/\b(eat|food|breakfast|lunch|dinner|snack|coffee|tea|restaurant|cook|meal)\b/.test(lower)) return "food";
  if (/\b(walk|run|gym|cycle|yoga|sport|workout|exercise|fitness|stretch|hike)\b/.test(lower)) return "health";
  if (/\b(code|meeting|work|project|sprint|email|office|standup|review|deploy)\b/.test(lower)) return "career";
  if (/\b(read|study|learn|course|tutorial|lesson|practice|exam|book|article)\b/.test(lower)) return "education";
  if (/\b(movie|tv|show|series|game|gaming|music|song|film|watch|netflix|anime)\b/.test(lower)) return "entertainment";
  if (/\b(shop|buy|purchase|grocery|mall|store|amazon)\b/.test(lower)) return "finance";
  if (/\b(drive|travel|flight|train|bus|road|trip|vacation)\b/.test(lower)) return "travel";
  if (/\b(friend|family|call|date|party|social|network|meet|hangout)\b/.test(lower)) return "relationships";
  if (/\b(clean|cook|laundry|shower|bath|groom|haircut|nap|sleep|rest|chore|errand)\b/.test(lower)) return "personal";
  return "personal";
}

export function formatDayHeader(dateStr: string): string {
  const day = dayjs(dateStr);
  const today = dayjs().startOf("day");
  const diff = today.diff(day.startOf("day"), "day");

  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return day.format("dddd");
  return day.format("MMMM D, YYYY");
}

export function formatDuration(durationMinutes: number): string {
  if (durationMinutes >= 60) {
    const h = Math.floor(durationMinutes / 60);
    const m = durationMinutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }
  return `${durationMinutes}m`;
}
