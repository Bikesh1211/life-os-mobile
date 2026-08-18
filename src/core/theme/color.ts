/**
 * Colour arithmetic, because React Native has no CSS.
 *
 * The web build expresses a theme in `color-mix()` and `var()` and lets the
 * browser resolve it at paint time. Nothing here can do that: a React Native
 * style wants a literal string. So every mix the web writes as a CSS function is
 * computed once, at module load, by these four helpers — which is the same
 * arithmetic, moved from the engine into the theme file.
 *
 * `mix` works in sRGB rather than oklab. The web asks for oklab because it is
 * mixing large washes where the difference shows; here the mixes are hairlines
 * and hover states a couple of percent apart, and a second colour-space
 * conversion for that would be weight without a visible return.
 */

export type Rgb = [number, number, number];

export function parse(hex: string): Rgb {
  const value = hex.replace("#", "").trim();
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

export function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Two colours, `amount` of the way from the first to the second. */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [parse(a), parse(b)];
  return toHex(x.map((c, i) => c + (y[i] - c) * amount) as Rgb);
}

/**
 * A translucent tint. This is what `color-mix(in oklab, X n%, transparent)`
 * means on the web, and it is the single most common expression in the theme
 * files — every hairline in the set is one.
 */
export function alpha(hex: string, value: number): string {
  const [r, g, b] = parse(hex);
  return `rgba(${r}, ${g}, ${b}, ${round(value)})`;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** `alpha`, but tolerant of an `rgba()` input — used by the scene layer. */
export function fade(color: string, value: number): string {
  if (color.startsWith("#")) return alpha(color, value);
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) return color;
  const parts = match[1].split(",").map((p) => Number.parseFloat(p.trim()));
  const [r, g, b, a = 1] = parts;
  return `rgba(${r}, ${g}, ${b}, ${round(a * value)})`;
}

export function lighten(hex: string, amount: number): string {
  return mix(hex, "#ffffff", amount);
}

export function darken(hex: string, amount: number): string {
  return mix(hex, "#000000", amount);
}
