import { deepAtmosphere, metalAtmosphere, paperAtmosphere } from "./atmospheres";
import { alpha } from "./color";
import { DARK_REFERENCE, LIGHT_REFERENCE, ensureContrast, readableOn } from "./contrast";
import {
  CONTEXTS,
  FAMILY_FOR,
  contextForPath,
  isExemptPath,
  type CinematicContext,
} from "./contexts";
import { derivePalette } from "./derive";
import { themeById } from "./movie-themes";
import type { ContextMode } from "./store";
import type { MovieTheme, ThemeAtmosphere, ThemeScheme, ThemeTokens } from "./types";

/**
 * What is actually on screen.
 *
 * One function, because the answer depends on three things at once — the theme
 * you picked, the room you are standing in, and how much of a room you asked
 * for — and working them out at each call site is how two components end up
 * disagreeing about what colour a card is.
 *
 * The order of precedence is the web's, and it is the order of specificity:
 * a full context beats the movie theme, a tinted context contributes only its
 * accent, an exempt route (the reading room, the Adventure Archive) takes
 * neither because it already is one.
 */

export interface ResolvedTheme {
  scheme: ThemeScheme;
  tokens: ThemeTokens;
  atmosphere: ThemeAtmosphere;
  /** The room, when one applies — for the band and the scene. */
  context?: CinematicContext;
  /** True when the context owns the palette, not merely the accent. */
  contextIsRoom: boolean;
  /** The selected movie theme, if it is not the application's own. */
  movie?: MovieTheme;
}

/* ── The application's own palette ───────────────────────────────────────── */

/**
 * Life OS with no theme on it.
 *
 * These are not new colours: they are the literals the hand-styled screens have
 * been carrying inline since the first module — `#0a0a15` for the ground,
 * `#14141f` for a card, `#9ca3af` for muted text. Naming them here is what lets
 * a theme replace them, and picking "Life OS" in settings puts them back
 * exactly as they were.
 */
const DEFAULT_DARK: ThemeTokens = {
  background: "#0a0a15",
  surface: "#14141f",
  surfaceElevated: "#1c1c2b",

  textPrimary: "#ffffff",
  textSecondary: "#d1d5db",
  textMuted: "#9ca3af",

  border: "rgba(255,255,255,0.06)",
  borderStrong: "rgba(255,255,255,0.14)",

  accent: "#60a5fa",
  accentHover: "#93c5fd",
  accentSubtle: "rgba(59,130,246,0.18)",
  accentContrast: "#0a0a15",

  success: "#22c55e",
  warning: "#f59e0b",
  danger: "#ef4444",

  shadow: "rgba(0,0,0,0.5)",
};

const DEFAULT_LIGHT: ThemeTokens = {
  /* A hair off white for the page and true white for a card. The screens were
     split between `#ffffff` and `#f9fafb` for the ground; a card that cannot be
     seen against its page is the reason the second one kept appearing, so the
     separation is made explicit here instead of per screen. */
  background: "#f8f9fb",
  surface: "#ffffff",
  surfaceElevated: "#f3f4f6",

  textPrimary: "#111827",
  textSecondary: "#374151",
  textMuted: "#6b7280",

  border: "#e5e7eb",
  borderStrong: "#d1d5db",

  accent: "#2563eb",
  accentHover: "#3b82f6",
  accentSubtle: "#dbeafe",
  accentContrast: "#ffffff",

  success: "#16a34a",
  warning: "#d97706",
  danger: "#dc2626",

  shadow: "rgba(0,0,0,0.12)",
};

/** The atmosphere Life OS itself has: a cool wash and nothing else. */
function defaultAtmosphere(tokens: ThemeTokens): ThemeAtmosphere {
  return deepAtmosphere(tokens.accent, { edge: tokens.accent });
}

function atmosphereFor(
  family: "paper" | "deep" | "metal",
  accent: string,
  edge?: string,
): ThemeAtmosphere {
  const options = edge ? { light: accent, edge } : { light: accent };
  if (family === "paper") return paperAtmosphere(accent, options);
  if (family === "metal") return metalAtmosphere(accent, options);
  return deepAtmosphere(accent, options);
}

/* ── Contexts, pre-derived ───────────────────────────────────────────────── */

interface DerivedContext {
  tokens: ThemeTokens;
  atmosphere: ThemeAtmosphere;
  /** The accent, made legible on a dark ground and on a light one. */
  onDark: string;
  onLight: string;
}

/**
 * Every room's palette, computed once at import.
 *
 * Thirty-one derivations, each of which runs a contrast search per token. Doing
 * that on every render of every screen would be thirty-one wasted milliseconds
 * a frame; doing it here costs it once, at a moment when nothing is animating.
 */
const DERIVED = new Map<string, DerivedContext>(
  CONTEXTS.map((context) => {
    const tokens = derivePalette(context.palette, context.scheme);
    return [
      context.id,
      {
        tokens,
        atmosphere: atmosphereFor(FAMILY_FOR[context.motif], tokens.accent),
        onDark: ensureContrast(context.palette.accent, DARK_REFERENCE),
        onLight: ensureContrast(context.palette.accent, LIGHT_REFERENCE),
      },
    ];
  }),
);

/* ── The resolver ────────────────────────────────────────────────────────── */

export interface ResolveInput {
  pathname: string;
  themeId: string;
  contextMode: ContextMode;
  /** The OS setting, used only when no movie theme is chosen. */
  systemScheme: ThemeScheme;
}

export function resolveTheme(input: ResolveInput): ResolvedTheme {
  const movie = themeById(input.themeId);
  const base: ThemeTokens = movie
    ? movie.tokens
    : input.systemScheme === "dark"
      ? DEFAULT_DARK
      : DEFAULT_LIGHT;
  const baseScheme: ThemeScheme = movie ? movie.scheme : input.systemScheme;
  const baseAtmosphere = movie ? movie.atmosphere : defaultAtmosphere(base);

  /* The reading room and the Adventure Archive are complete environments
     already. A context behind either would be two atmospheres on one screen. */
  const exempt = isExemptPath(input.pathname);
  const context = exempt ? undefined : contextForPath(input.pathname);
  const derived = context ? DERIVED.get(context.id) : undefined;

  if (!context || !derived || input.contextMode === "off") {
    return {
      scheme: baseScheme,
      tokens: base,
      atmosphere: baseAtmosphere,
      context: exempt ? undefined : context,
      contextIsRoom: false,
      movie,
    };
  }

  if (input.contextMode === "tint") {
    /* The accent, and only the accent. Surfaces, text and borders stay with the
       global theme — letting a context touch them is what would turn thirty-one
       modules into thirty-one applications. */
    const accent = baseScheme === "light" ? derived.onLight : derived.onDark;
    return {
      scheme: baseScheme,
      tokens: {
        ...base,
        accent,
        accentHover: ensureContrast(
          derived.tokens.accentHover,
          baseScheme === "light" ? LIGHT_REFERENCE : DARK_REFERENCE,
          3,
        ),
        accentSubtle: alpha(accent, baseScheme === "light" ? 0.11 : 0.13),
        accentContrast: readableOn(accent),
        border: alpha(accent, baseScheme === "light" ? 0.22 : 0.18),
        borderStrong: alpha(accent, baseScheme === "light" ? 0.4 : 0.34),
      },
      atmosphere: atmosphereFor(FAMILY_FOR[context.motif], accent, baseAtmosphere.edge),
      context,
      contextIsRoom: false,
      movie,
    };
  }

  /* `full` — the whole room. */
  return {
    scheme: context.scheme,
    tokens: derived.tokens,
    atmosphere: derived.atmosphere,
    context,
    contextIsRoom: true,
    movie,
  };
}

export { DEFAULT_DARK, DEFAULT_LIGHT };
