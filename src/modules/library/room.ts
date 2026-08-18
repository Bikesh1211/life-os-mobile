import { alpha, mix } from "@/core/theme/color";
import type { ThemeTokens } from "@/core/theme/types";

/**
 * The reading room keeps its own light.
 *
 * Every other screen follows the theme you picked. This one does not, and that
 * is the point rather than an oversight: `/library` is a *place*, and a place
 * that repainted itself to match the rest of the application would be a
 * differently-coloured list of writing instead of a room you walk into.
 *
 * These are the web build's `--lb-*` values, which are its `--hp-*` values,
 * which are the Harry Potter theme's — one set of numbers, three consumers.
 * Selecting that theme spreads this light to the rest of the application; it
 * never changes the room.
 */

const GOLD = "#d9b46a";
const CANDLE = "#e8a855";
const PARCHMENT = "#ece5d6";
const MUTED = "#9a9284";
const INK = "#04060e";
const EMERALD = "#2c6d5c";

export const ROOM: ThemeTokens = {
  background: "#0b0d14",
  surface: "#12141d",
  surfaceElevated: "#171922",

  textPrimary: PARCHMENT,
  textSecondary: mix(PARCHMENT, MUTED, 0.28),
  textMuted: MUTED,

  border: alpha(GOLD, 0.18),
  borderStrong: alpha(GOLD, 0.34),

  accent: GOLD,
  accentHover: CANDLE,
  accentSubtle: alpha(GOLD, 0.12),
  accentContrast: INK,

  success: mix(EMERALD, "#7fd8b8", 0.3),
  warning: CANDLE,
  danger: "#c25b6b",

  shadow: "rgba(0, 0, 0, 0.55)",
};

/** Candlelight, for the pool of light behind the entrance. */
export const ROOM_CANDLE = CANDLE;

/** The parchment the prose is set on, for the reader's page. */
export const ROOM_PARCHMENT = "#f0e6d2";
