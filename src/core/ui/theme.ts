import { useMemo } from "react";

import { useResolvedTheme } from "@/core/theme/runtime";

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

/**
 * The palette the hand-styled screens already use, in one place.
 *
 * The shape is unchanged — twenty-odd screens read `theme.cardBg` and none of
 * them had to be touched. What changed is where the colours come from: this is
 * now a view onto the resolved theme, so the same field names carry Dune's sand
 * or the mission dossier's charcoal depending on the theme picked and the room
 * the screen is standing in.
 */
export function useTheme(): AppTheme {
  const { tokens, scheme } = useResolvedTheme();
  const isDark = scheme === "dark";

  return useMemo(
    () => ({
      isDark,
      bg: tokens.background,
      cardBg: tokens.surface,
      fg: tokens.textPrimary,
      muted: tokens.textMuted,
      border: tokens.border,
      fieldBg: tokens.surfaceElevated,
      divider: tokens.border,
      accent: tokens.accent,
      accentSoft: tokens.accentSubtle,
      danger: tokens.danger,
      success: tokens.success,
      warning: tokens.warning,
    }),
    [tokens, isDark],
  );
}
