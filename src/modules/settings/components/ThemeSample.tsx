import { View } from "react-native";

import { DEFAULT_DARK, DEFAULT_LIGHT } from "@/core/theme/resolve";
import { themeById } from "@/core/theme/movie-themes";
import { useResolvedTheme } from "@/core/theme/runtime";
import type { ThemeId } from "@/core/theme/types";

/**
 * A theme, at the size of a favicon.
 *
 * Four bands rather than a miniature interface: the page, the chrome, a card
 * and the accent. At 44×28 a sidebar-and-cards mock is illegible — it becomes
 * noise pretending to be information — so this shows the four colours a reader
 * is actually choosing between and nothing else.
 *
 * The colours are the theme's real tokens, read from the same catalogue the
 * application paints from, so a theme cannot be edited without its sample
 * following. The "Life OS" sample shows the *live* default palette, which is
 * the honest way to show "off".
 *
 * `accessibilityElementsHidden`: the row's text names the theme and its mood is
 * described in words, so there is nothing here for a screen reader to lose.
 */
export function ThemeSample({ themeId }: { themeId: ThemeId }) {
  const { scheme } = useResolvedTheme();
  const theme = themeById(themeId);
  const tokens = theme
    ? theme.tokens
    : scheme === "dark"
      ? DEFAULT_DARK
      : DEFAULT_LIGHT;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 44,
        height: 28,
        borderRadius: 7,
        overflow: "hidden",
        flexDirection: "row",
        borderWidth: 1,
        borderColor: tokens.border,
        backgroundColor: tokens.background,
      }}
    >
      {/* The chrome. */}
      <View style={{ width: "30%", backgroundColor: tokens.surface }} />

      {/* A card, and the accent on it. */}
      <View style={{ flex: 1, justifyContent: "center", gap: 3, paddingHorizontal: 3 }}>
        <View style={{ height: 4, borderRadius: 1, backgroundColor: tokens.surfaceElevated }} />
        <View style={{ height: 4, width: "62%", borderRadius: 1, backgroundColor: tokens.accent }} />
      </View>
    </View>
  );
}
