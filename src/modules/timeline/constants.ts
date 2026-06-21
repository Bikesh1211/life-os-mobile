import {
  Briefcase,
  Building2,
  CircleUser,
  Coins,
  GraduationCap,
  Heart,
  Plane,
  PlayCircle,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react-native";

import type { TimelineCategory, TimelineImportance } from "./types";

export const CATEGORY_COLORS: Record<TimelineCategory, string> = {
  personal: "#3b82f6",
  career: "#8b5cf6",
  education: "#14b8a6",
  health: "#22c55e",
  finance: "#eab308",
  travel: "#f97316",
  relationships: "#ec4899",
  business: "#6366f1",
  entertainment: "#a855f7",
  custom: "#78716c",
};

export const CATEGORY_NAMES: Record<TimelineCategory, string> = {
  personal: "Personal",
  career: "Career",
  education: "Education",
  health: "Health",
  finance: "Finance",
  travel: "Travel",
  relationships: "Relationships",
  business: "Business",
  entertainment: "Entertainment",
  custom: "Custom",
};

export const CATEGORY_ICONS: Record<TimelineCategory, LucideIcon> = {
  personal: CircleUser,
  career: Briefcase,
  education: GraduationCap,
  health: Heart,
  finance: Coins,
  travel: Plane,
  relationships: Users,
  business: Building2,
  entertainment: PlayCircle,
  custom: Star,
};

export const IMPORTANCE_COLORS: Record<TimelineImportance, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#9ca3af",
};

export const IMPORTANCE_NAMES: Record<TimelineImportance, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const RECURRENCE_NAMES: Record<string, string> = {
  none: "None",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

export const MOOD_EMOJIS: Record<number, string> = {
  1: "😫",
  2: "😟",
  3: "😐",
  4: "😊",
  5: "🤩",
};

export const ENERGY_EMOJIS: Record<number, string> = {
  1: "🪫",
  2: "🔋",
  3: "⚡",
  4: "🔥",
  5: "💫",
};

export const ACTIVITY_TYPE_SUGGESTIONS: Record<string, string[]> = {
  personal: [
    "Cleaning",
    "Cooking",
    "Grooming",
    "Laundry",
    "Errands",
    "Planning",
    "Journaling",
  ],
  career: [
    "Coding",
    "Meeting",
    "Research",
    "Project Work",
    "Learning",
    "Planning",
    "Writing",
    "Email",
  ],
  education: [
    "Reading",
    "Course",
    "Practice",
    "Tutorial",
    "Study Session",
    "Exam",
  ],
  health: [
    "Walking",
    "Running",
    "Gym",
    "Cycling",
    "Yoga",
    "Sports",
    "Meditation",
    "Stretching",
  ],
  finance: [
    "Shopping",
    "Bills",
    "Budget Review",
    "Investment",
    "Banking",
  ],
  travel: [
    "Driving",
    "Public Transport",
    "Flight",
    "Road Trip",
    "Exploring",
  ],
  relationships: [
    "Friends",
    "Family Time",
    "Date",
    "Networking",
    "Call",
    "Event",
  ],
  business: [
    "Client Meeting",
    "Strategy",
    "Marketing",
    "Product Work",
    "Sales",
  ],
  entertainment: [
    "Movie",
    "TV Show",
    "Gaming",
    "Music",
    "Reading Fiction",
    "Streaming",
  ],
};

export const PRESET_COLORS: string[] = [
  "#3b82f6",
  "#8b5cf6",
  "#14b8a6",
  "#22c55e",
  "#eab308",
  "#f97316",
  "#ec4899",
  "#6366f1",
  "#a855f7",
  "#ef4444",
  "#06b6d4",
  "#78716c",
];

export type IconOption = { value: string; label: string; Icon: LucideIcon };

export const ICON_OPTIONS: IconOption[] = [
  { value: "IconStar", label: "Star", Icon: Star },
  { value: "IconHeart", label: "Heart", Icon: Heart },
  { value: "IconBriefcase", label: "Briefcase", Icon: Briefcase },
  { value: "IconSchool", label: "School", Icon: GraduationCap },
  { value: "IconCoin", label: "Coin", Icon: Coins },
  { value: "IconPlane", label: "Plane", Icon: Plane },
  { value: "IconUsers", label: "Users", Icon: Users },
  { value: "IconBuildingStore", label: "Building", Icon: Building2 },
  { value: "IconPlayerPlay", label: "Play", Icon: PlayCircle },
  { value: "IconUser", label: "User", Icon: CircleUser },
];
