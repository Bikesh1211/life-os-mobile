import {
  Award,
  Check,
  ClipboardCheck,
  Crown,
  Droplet,
  Flame,
  Hand,
  Heart,
  Moon,
  Repeat,
  Shield,
  Sparkles,
  Star,
  Sunrise,
  Target,
  TrendingUp,
  Wind,
  Zap,
} from "lucide-react-native";
import type { ComponentType } from "react";

import type { BadgeCategory, ChallengeType } from "./types";

export const XP_COLOR = "#eab308";

type IconType = ComponentType<{ size?: number; color?: string }>;

/**
 * The API stores an icon slug per achievement and badge. These are the slugs
 * the web app seeds; anything unrecognised falls back to {@link FALLBACK_ICON}.
 */
export const REWARD_ICONS: Record<string, IconType> = {
  award: Award,
  check: Check,
  "clipboard-check": ClipboardCheck,
  crown: Crown,
  droplet: Droplet,
  flame: Flame,
  hand: Hand,
  heart: Heart,
  moon: Moon,
  repeat: Repeat,
  shield: Shield,
  sparkles: Sparkles,
  star: Star,
  sunrise: Sunrise,
  target: Target,
  "trending-up": TrendingUp,
  wind: Wind,
  zap: Zap,
};

export const FALLBACK_ICON: IconType = Star;

export const BADGE_CATEGORY_COLORS: Record<BadgeCategory, string> = {
  habits: "#22c55e",
  tasks: "#3b82f6",
  routines: "#8b5cf6",
  streaks: "#f97316",
  general: "#6b7280",
  integrity: "#06b6d4",
  grooming: "#ec4899",
};

export const BADGE_CATEGORY_ORDER: BadgeCategory[] = [
  "streaks",
  "habits",
  "tasks",
  "routines",
  "integrity",
  "grooming",
  "general",
];

export const CHALLENGE_TYPE_COLORS: Record<ChallengeType, string> = {
  daily: "#3b82f6",
  weekly: "#8b5cf6",
  monthly: "#14b8a6",
};
