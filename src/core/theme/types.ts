/**
 * The theme contract.
 *
 * Sixteen tokens, and every surface in the mobile app is painted from them.
 * Same list the web build uses, deliberately: the two products share a theme
 * catalogue, and a token that exists on one side and not the other is a theme
 * that looks like two different applications depending on which screen you are
 * holding.
 *
 * Every value is a literal colour string — a hex or an `rgba()`. React Native
 * resolves nothing at paint time, so nothing here may contain a `var()` or a
 * `color-mix()`; those are computed in the theme files by `color.ts`.
 */
export interface ThemeTokens {
  /** The page itself — the furthest-back surface. */
  background: string;
  /** Cards, panels, inputs: one step forward from the page. */
  surface: string;
  /** Sheets, menus, pressed states: one step forward again. */
  surfaceElevated: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  /** The hairline. Usually a translucent tint of the accent or the text. */
  border: string;
  /** For a border that has to be seen rather than felt — focus, selection. */
  borderStrong: string;

  accent: string;
  accentHover: string;
  /** The wash behind a selected chip or a light-variant button. */
  accentSubtle: string;
  /** Text placed *on* the accent. Contrast, not decoration. */
  accentContrast: string;

  success: string;
  warning: string;
  danger: string;

  /** The shadow colour. Deeper on dark themes, barely there on light. */
  shadow: string;
}

/**
 * Whether a theme is a dark room or a lit one.
 *
 * Load-bearing rather than cosmetic: the status bar, the keyboard appearance
 * and every `isDark ?` branch left in the app read it. Dune is the only light
 * one so far, and it is the reason this field exists at all.
 */
export type ThemeScheme = "light" | "dark";

/**
 * Everything a theme is beyond its palette.
 *
 * The web expresses atmosphere as CSS gradient strings. React Native has no
 * such thing, so the same three ideas are carried as *parameters* and drawn by
 * `Atmosphere` — the family decides which drawing is used, and the four colours
 * decide what it is drawn in. Same authored values on both sides; different
 * renderers.
 */
export interface ThemeAtmosphere {
  /**
   *   paper  organic and textured: grain at two odd angles, a warm source
   *          overhead. Wizarding, Middle-earth, desert, jungle.
   *   deep   cold and empty: one wash from far above, falling off to black at
   *          the foot of the screen.
   *   metal  hard surfaces and hard light: no grain, a highlight along the top
   *          edge of everything, a vignette pulling the corners down.
   */
  family: "paper" | "deep" | "metal";
  /** Where the light comes from. */
  light: string;
  /** A second, dimmer source. `paper` only. */
  fill: string;
  /** The hairline along a card's top edge, and what a card's shadow warms to. */
  edge: string;
  /** Grain strength, as a fraction of the text colour. `paper` only. */
  grain: number;
}

export interface MovieTheme {
  id: ThemeId;
  /** Shown on the row. */
  name: string;
  /** The one-word register — "Wizarding", "Cosmic". */
  subtitle: string;
  /** One sentence, under the name. */
  description: string;
  /** Announced to screen readers in place of the swatch. */
  mood: string;
  scheme: ThemeScheme;
  tokens: ThemeTokens;
  atmosphere: ThemeAtmosphere;
}

/**
 * How far a theme goes.
 *
 *   full     grain, washes, gilt edges, warmed shadows — the whole treatment.
 *   palette  colour only.
 *
 * Separate from the theme itself because they are separate questions: someone
 * can want Gotham's charcoal without wanting texture on every card.
 */
export type ThemeDepth = "full" | "palette";

/**
 * `default` is not a movie theme — it is the absence of one, and it exists
 * because a preference you cannot leave is a trap.
 */
export type ThemeId =
  | "default"
  | "harry-potter"
  | "marvel"
  | "dc"
  | "interstellar"
  | "star-wars"
  | "lotr"
  | "dune"
  | "jurassic-park"
  | "matrix"
  | "bond"
  | "dark-knight";
