import dayjs from "dayjs";

import type {
  CountdownEvent,
  CountdownFormValues,
  CreateCountdownInput,
} from "./types";

export type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isPast: boolean;
};

/**
 * The server's `progress` is a snapshot taken at request time. Recompute from
 * `targetDate` so the UI stays accurate while the screen is open.
 */
export function remainingUntil(
  target: string | Date,
  now: number = Date.now(),
): Remaining {
  const totalSeconds = Math.floor((dayjs(target).valueOf() - now) / 1000);
  const clamped = Math.max(0, totalSeconds);
  return {
    days: Math.floor(clamped / 86400),
    hours: Math.floor((clamped % 86400) / 3600),
    minutes: Math.floor((clamped % 3600) / 60),
    seconds: clamped % 60,
    totalSeconds: clamped,
    isPast: totalSeconds <= 0,
  };
}

/** 0–100, how far the event has travelled from creation to target. */
export function elapsedPercent(
  event: Pick<CountdownEvent, "createdAt" | "targetDate">,
  now: number = Date.now(),
): number {
  const created = dayjs(event.createdAt).valueOf();
  const target = dayjs(event.targetDate).valueOf();
  const span = target - created;
  if (span <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round(((now - created) / span) * 100)));
}

export function formatRemaining(r: Remaining): string {
  if (r.isPast) return "Happened";
  if (r.days > 0) return `${r.days}d ${r.hours}h`;
  if (r.hours > 0) return `${r.hours}h ${r.minutes}m`;
  if (r.minutes > 0) return `${r.minutes}m ${r.seconds}s`;
  return `${r.seconds}s`;
}

export function formatEventDate(event: {
  targetDate: string;
  eventTime: string | null;
}): string {
  const date = dayjs(event.targetDate).format("ddd, MMM D, YYYY");
  return event.eventTime ? `${date} · ${event.eventTime}` : date;
}

export function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** `"14:30"` on the event's date, as the UTC ISO string the API expects. */
export function combineDateAndTime(
  isoDate: string,
  time: string | null,
): string {
  const base = dayjs(isoDate);
  if (!time) return base.toDate().toISOString();
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return base.toDate().toISOString();
  }
  return base
    .hour(hours)
    .minute(minutes)
    .second(0)
    .millisecond(0)
    .toDate()
    .toISOString();
}

export function timeFromIso(iso: string): string {
  return dayjs(iso).format("HH:mm");
}

/** Flattens sheet form state into the body the countdown API accepts. */
export function toCountdownPayload(
  values: CountdownFormValues,
): CreateCountdownInput {
  const eventTime = values.eventTime.trim();
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    eventDate: combineDateAndTime(values.eventDate, eventTime || null),
    eventTime: eventTime || undefined,
    location: values.location.trim(),
    organizer: values.organizer.trim(),
    notes: values.notes.trim(),
    recurrence: values.recurrence,
    isFavorited: values.isFavorited,
  };
}
