import type { ThemeAtmosphere } from "./types";

/**
 * Three ways a theme can be *made*.
 *
 * Thirty hand-written atmospheres would be thirty chances to drift, and most of
 * them would be the same three ideas anyway — so the ideas are written once and
 * parameterised. A theme picks a family and passes its own light.
 *
 * On the web these functions return CSS gradient strings. Here they return the
 * parameters and `Atmosphere` does the drawing, which is the only honest
 * translation: React Native cannot layer six gradients on one view, so the
 * renderer picks the two that carry the idea and skips the four that were
 * carrying detail nobody sees at 390 points wide.
 */

interface AtmosphereOptions {
  /** Where the light comes from. Defaults to the theme's accent. */
  light?: string;
  /** A second, dimmer source. `paper` only. */
  fill?: string;
  /** The hairline along a card's top edge. Defaults to the accent. */
  edge?: string;
  /** Grain strength, as a fraction of the text colour. `paper` only. */
  grain?: number;
}

/**
 * Parchment, canvas, sand, leaf litter.
 *
 * The Library's own treatment, generalised so every organic theme inherits it
 * rather than approximating it.
 */
export function paperAtmosphere(accent: string, options: AtmosphereOptions = {}): ThemeAtmosphere {
  const light = options.light ?? accent;
  return {
    family: "paper",
    light,
    fill: options.fill ?? light,
    edge: options.edge ?? accent,
    grain: (options.grain ?? 2) / 100,
  };
}

/** Vacuum, ocean trench, night sky. One cold source, a long way up. */
export function deepAtmosphere(accent: string, options: AtmosphereOptions = {}): ThemeAtmosphere {
  const light = options.light ?? accent;
  return {
    family: "deep",
    light,
    fill: options.fill ?? light,
    edge: options.edge ?? accent,
    grain: 0.014,
  };
}

/**
 * Gunmetal, wet concrete, a black car at night.
 *
 * No grain at all, which is the point — texture would soften surfaces whose
 * whole character is that they are hard.
 */
export function metalAtmosphere(accent: string, options: AtmosphereOptions = {}): ThemeAtmosphere {
  const light = options.light ?? accent;
  return {
    family: "metal",
    light,
    fill: options.fill ?? light,
    edge: options.edge ?? "#ffffff",
    grain: 0,
  };
}
