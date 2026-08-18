import { alpha, mix } from "./color";
import { AA, contrast, ensureContrast, readableOn } from "./contrast";
import type { ThemeTokens } from "./types";

/**
 * A complete environment from five authored colours.
 *
 * The Library is not a tint. It is a *room* — its own ground, its own paper,
 * its own ink, its own gold — and that is the difference between a theme and an
 * experience. Giving thirty-one features that treatment means thirty-one full
 * palettes, and hand-authoring sixteen tokens each would be four hundred and
 * ninety-six values nobody could keep coherent.
 *
 * So each context authors the five that carry its identity and everything else
 * is derived here. Derivation is not a shortcut: it is what guarantees that
 * secondary text is always exactly one step quieter than primary, that every
 * border tints from the accent rather than being a grey nobody chose, and that
 * no combination in any of the thirty-one rooms falls below AA.
 */
export interface ContextPalette {
  /** The furthest-back surface: the screen itself. */
  background: string;
  /** Cards and panels. */
  surface: string;
  /** Sheets, menus, raised things. */
  surfaceElevated: string;
  /** The colour text is written in. */
  ink: string;
  /** The one colour the room is identified by. */
  accent: string;
}

export function derivePalette(p: ContextPalette, scheme: "light" | "dark"): ThemeTokens {
  const dark = scheme === "dark";
  /* Which way "quieter" goes. On a dark ground text fades toward the ground; on
     a light one it does the same — so both simply mix toward the background,
     and the direction takes care of itself. */
  const toward = p.background;

  /* Each step is measured, not guessed: `ensureContrast` pulls a value back
     toward legibility if the mix took it too far. Secondary aims at the same
     4.5:1 body-text bar as primary because it *is* body text in most of this
     application; muted is held to it too, since it carries real prose and not
     only labels. */
  const textPrimary = ensureContrast(p.ink, p.surface, AA);
  const textSecondary = ensureContrast(mix(p.ink, toward, 0.26), p.surface, AA);
  const textMuted = ensureContrast(mix(p.ink, toward, 0.44), p.surface, AA);

  const accent = ensureContrast(p.accent, p.surface, AA);
  const accentHover = ensureContrast(mix(accent, dark ? "#ffffff" : "#000000", 0.22), p.surface, 3);

  return {
    background: p.background,
    surface: p.surface,
    surfaceElevated: p.surfaceElevated,

    textPrimary,
    textSecondary,
    textMuted,

    /* Borders tint from the accent rather than from grey. It is a small thing
       and it is most of why the Library's hairlines read as gold leaf and not
       as a table rule. */
    border: alpha(accent, dark ? 0.18 : 0.22),
    borderStrong: alpha(accent, dark ? 0.34 : 0.4),

    accent,
    accentHover,
    accentSubtle: alpha(accent, dark ? 0.13 : 0.11),
    accentContrast: readableOn(accent),

    /* Status keeps its meaning and takes the room's temperature: each is mixed
       a little toward the accent so a success tick in the wizarding library is
       a *warm* green, then pulled back if the mix cost it legibility. */
    success: ensureContrast(mix(dark ? "#5fbf8f" : "#3f7a58", accent, 0.16), p.surface, 3),
    warning: ensureContrast(mix(dark ? "#d9a441" : "#9c6f26", accent, 0.16), p.surface, 3),
    danger: ensureContrast(mix(dark ? "#d0655c" : "#a54b3a", accent, 0.12), p.surface, 3),

    shadow: dark ? "rgba(0, 0, 0, 0.62)" : alpha(mix(p.ink, "#000000", 0.3), 0.16),
  };
}

/** Every check a derived palette has to pass, for the audit script. */
export function auditPalette(t: ThemeTokens): { label: string; ratio: number; min: number }[] {
  return [
    { label: "textPrimary/background", ratio: contrast(t.textPrimary, t.background), min: AA },
    { label: "textPrimary/surface", ratio: contrast(t.textPrimary, t.surface), min: AA },
    { label: "textSecondary/surface", ratio: contrast(t.textSecondary, t.surface), min: AA },
    { label: "textMuted/surface", ratio: contrast(t.textMuted, t.surface), min: AA },
    { label: "accent/surface", ratio: contrast(t.accent, t.surface), min: AA },
    { label: "onAccent", ratio: contrast(t.accentContrast, t.accent), min: AA },
  ];
}
