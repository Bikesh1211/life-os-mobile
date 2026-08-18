import { useColorScheme } from "@/core/theme/runtime";

export type HubPalette = {
  bg: string;
  card: string;
  cardElevated: string;
  cardBorder: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  accent: string;
  accentSoft: string;
  accentStrong: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  streak: string;
  skeleton: string;
  overlay: string;
};

const DARK: HubPalette = {
  bg: "#0a0a15",
  card: "#14141f",
  cardElevated: "#1a1a28",
  cardBorder: "rgba(255,255,255,0.06)",
  divider: "rgba(255,255,255,0.05)",
  textPrimary: "#ffffff",
  textSecondary: "#d1d5db",
  textMuted: "#9ca3af",
  textInverse: "#0a0a15",
  accent: "#60a5fa",
  accentSoft: "rgba(96,165,250,0.18)",
  accentStrong: "#3b82f6",
  success: "#34d399",
  warning: "#fbbf24",
  danger: "#f87171",
  info: "#a78bfa",
  streak: "#fb923c",
  skeleton: "rgba(255,255,255,0.06)",
  overlay: "rgba(0,0,0,0.55)",
};

const LIGHT: HubPalette = {
  bg: "#f9fafb",
  card: "#ffffff",
  cardElevated: "#ffffff",
  cardBorder: "#e5e7eb",
  divider: "#f3f4f6",
  textPrimary: "#111827",
  textSecondary: "#374151",
  textMuted: "#6b7280",
  textInverse: "#ffffff",
  accent: "#2563eb",
  accentSoft: "rgba(37,99,235,0.10)",
  accentStrong: "#1d4ed8",
  success: "#059669",
  warning: "#d97706",
  danger: "#dc2626",
  info: "#7c3aed",
  streak: "#ea580c",
  skeleton: "#e5e7eb",
  overlay: "rgba(15,23,42,0.45)",
};

export function getHubColors(scheme: string | null | undefined): HubPalette {
  return scheme === "dark" ? DARK : LIGHT;
}

export function useHubPalette(): HubPalette {
  const scheme = useColorScheme();
  return getHubColors(scheme);
}

export const HUB_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const HUB_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

type TypographyRole = {
  fontSize: number;
  lineHeight: number;
  fontWeight: "400" | "500" | "600" | "700" | "800";
  letterSpacing?: number;
};

export const HUB_TYPOGRAPHY = {
  greeting: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.4,
  } satisfies TypographyRole,
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    letterSpacing: -0.2,
  } satisfies TypographyRole,
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "700",
  } satisfies TypographyRole,
  stat: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.4,
  } satisfies TypographyRole,
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  } satisfies TypographyRole,
  bodyEmphasis: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  } satisfies TypographyRole,
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
  } satisfies TypographyRole,
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 0.6,
  } satisfies TypographyRole,
} as const;
