import { useColorScheme } from "react-native";
import { useMemo } from "react";

export type AppTheme = {
  isDark: boolean;
  bg: string;
  cardBg: string;
  fg: string;
  muted: string;
  border: string;
  fieldBg: string;
  divider: string;
  accent: string;
  accentSoft: string;
  danger: string;
  success: string;
  warning: string;
};

/** The palette the hand-styled screens in this app already use, in one place. */
export function useTheme(): AppTheme {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return useMemo(
    () => ({
      isDark,
      bg: isDark ? "#0a0a15" : "#ffffff",
      cardBg: isDark ? "#14141f" : "#ffffff",
      fg: isDark ? "#ffffff" : "#111827",
      muted: isDark ? "#9ca3af" : "#6b7280",
      border: isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb",
      fieldBg: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
      divider: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)",
      accent: "#3b82f6",
      accentSoft: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
      danger: "#ef4444",
      success: "#22c55e",
      warning: "#f59e0b",
    }),
    [isDark],
  );
}
