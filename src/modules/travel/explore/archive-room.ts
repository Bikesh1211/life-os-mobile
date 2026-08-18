import { alpha, mix } from "@/core/theme/color";
import type { ThemeTokens } from "@/core/theme/types";

/**
 * The Adventure Archive keeps its own brass.
 *
 * Like the reading room, and for the same reason: Explore is a *place* — a
 * field desk with maps on it — and a place that repainted itself to match
 * whatever theme was selected would be a differently-coloured list of trips.
 *
 * These are the web build's `--xp-*` values in their dark form. The archive is
 * a lamp-lit desk at night on both sides; the light variant exists on the web
 * because a browser window can be a bright room, and a phone screen held in one
 * is not the same thing.
 */

const BRASS = "#d9a441";
const EXPEDITION = "#e0705c";
const TRAIL = "#c98f4e";
const PARCHMENT = "#f0e9de";
const MUTED = "#a09385";

export const ARCHIVE: ThemeTokens = {
  background: "#0f0c09",
  surface: "#16120d",
  surfaceElevated: "#1a1510",

  textPrimary: PARCHMENT,
  textSecondary: mix(PARCHMENT, MUTED, 0.3),
  textMuted: MUTED,

  border: alpha(BRASS, 0.18),
  borderStrong: alpha(BRASS, 0.34),

  accent: BRASS,
  accentHover: TRAIL,
  accentSubtle: alpha(BRASS, 0.12),
  accentContrast: "#0a0705",

  success: "#6aa87f",
  warning: TRAIL,
  danger: EXPEDITION,

  shadow: "rgba(0, 0, 0, 0.6)",
};

/** The red an expedition is marked in — a route line, a pin, a heading. */
export const ARCHIVE_EXPEDITION = EXPEDITION;

/** Contour lines and the wash behind a map. */
export const ARCHIVE_TERRAIN = "rgba(232, 220, 198, 0.22)";
