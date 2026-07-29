import {
  Archive,
  Cake,
  CircleCheck,
  Film,
  GraduationCap,
  Heart,
  Hourglass,
  Music2,
  PartyPopper,
  Plane,
  Rocket,
  Settings,
  Star,
  Sun,
  Ticket,
  TreePalm,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react-native";

import type {
  CountdownCategory,
  CountdownFilter,
  CountdownRecurrence,
  CountdownStatus,
} from "./types";

export const ACCENT = "#3b82f6";

type CategoryConfig = {
  label: string;
  icon: LucideIcon;
  color: string;
};

export const CATEGORY_CONFIG: Record<CountdownCategory, CategoryConfig> = {
  football: { label: "Football", icon: Trophy, color: "#22c55e" },
  movies: { label: "Movies", icon: Film, color: "#ef4444" },
  concerts: { label: "Concerts", icon: Music2, color: "#a855f7" },
  travel: { label: "Travel", icon: Plane, color: "#3b82f6" },
  retreats: { label: "Retreats", icon: Sun, color: "#f59e0b" },
  birthdays: { label: "Birthdays", icon: Cake, color: "#ec4899" },
  weddings: { label: "Weddings", icon: Heart, color: "#f43f5e" },
  festivals: { label: "Festivals", icon: PartyPopper, color: "#10b981" },
  exams: { label: "Exams", icon: GraduationCap, color: "#6366f1" },
  meetings: { label: "Meetings", icon: Users, color: "#8b5cf6" },
  "product-launches": { label: "Launches", icon: Rocket, color: "#06b6d4" },
  holidays: { label: "Holidays", icon: TreePalm, color: "#14b8a6" },
  personal: { label: "Personal", icon: Star, color: "#f97316" },
  custom: { label: "Custom", icon: Settings, color: "#6b7280" },
};

export const CATEGORY_ORDER: CountdownCategory[] = [
  "personal",
  "birthdays",
  "travel",
  "movies",
  "concerts",
  "football",
  "festivals",
  "weddings",
  "exams",
  "meetings",
  "product-launches",
  "holidays",
  "retreats",
  "custom",
];

export function categoryConfig(category: string): CategoryConfig {
  return (
    CATEGORY_CONFIG[category as CountdownCategory] ?? CATEGORY_CONFIG.custom
  );
}

export const STATUS_NAMES: Record<CountdownStatus, string> = {
  pending: "Pending",
  completed: "Completed",
  archived: "Archived",
};

export const RECURRENCE_NAMES: Record<CountdownRecurrence, string> = {
  none: "One-time",
  yearly: "Yearly",
};

type FilterConfig = {
  label: string;
  icon: LucideIcon;
  /** Sent to the API when set; otherwise the filter is applied client-side. */
  status?: CountdownStatus;
};

export const FILTER_CONFIG: Record<CountdownFilter, FilterConfig> = {
  upcoming: { label: "Upcoming", icon: Hourglass },
  favorites: { label: "Favorites", icon: Heart },
  completed: { label: "Completed", icon: CircleCheck, status: "completed" },
  archived: { label: "Archived", icon: Archive, status: "archived" },
  all: { label: "All", icon: Ticket },
};

export const FILTER_ORDER: CountdownFilter[] = [
  "upcoming",
  "favorites",
  "completed",
  "archived",
  "all",
];
