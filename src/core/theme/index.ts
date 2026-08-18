export { CinematicBackground } from "./CinematicBackground";
export { CinematicBand } from "./CinematicBand";

export { alpha, darken, fade, lighten, mix } from "./color";
export { AA, contrast, ensureContrast, readableOn } from "./contrast";

export {
  CONTEXTS,
  FAMILY_FOR,
  SCENE_FOR,
  contextById,
  contextForPath,
  isExemptPath,
} from "./contexts";
export type { CinematicContext, MotifId } from "./contexts";

export { derivePalette } from "./derive";
export type { ContextPalette } from "./derive";

export { MOVIE_THEMES, isThemeId, themeById } from "./movie-themes";

export { DEFAULT_DARK, DEFAULT_LIGHT, resolveTheme } from "./resolve";
export type { ResolvedTheme } from "./resolve";

export { P, ThemeBridge, useColorScheme, useResolvedTheme, useThemeTokens } from "./runtime";

export { DEFAULT_PREFS, useThemeStore } from "./store";
export type {
  AmbientEffects,
  BackgroundIntensity,
  ContextMode,
  MotionPreference,
  ThemePrefs,
} from "./store";

export type {
  MovieTheme,
  ThemeAtmosphere,
  ThemeDepth,
  ThemeId,
  ThemeScheme,
  ThemeTokens,
} from "./types";
