import { deepAtmosphere, metalAtmosphere, paperAtmosphere } from "./atmospheres";
import { alpha, lighten, mix } from "./color";
import type { MovieTheme, ThemeId } from "./types";

/**
 * The ten released themes.
 *
 * Every colour is the web build's colour. Where the web writes
 * `color-mix(in oklab, X 18%, transparent)` this writes `alpha(X, 0.18)`, and
 * where it writes `var(--hp-gold)` this writes the hex that variable holds —
 * the arithmetic moved from the browser into the module, and nothing else
 * changed. Two products, one catalogue: a theme that drifted between them would
 * be the same name for two different rooms.
 *
 * They are kept in one file rather than ten because a mobile theme is only its
 * tokens and its atmosphere family, and ten files of thirty lines each is a
 * directory you have to open ten times to read once.
 */

/* ── The Library's own light, which Harry Potter *is* ─────────────────────── */

const HP = {
  bg: "#0b0d14",
  surface: "#12141d",
  card: "#171922",
  fg: "#ece5d6",
  muted: "#9a9284",
  gold: "#d9b46a",
  candle: "#e8a855",
  emerald: "#2c6d5c",
  ink: "#04060e",
};

/**
 * 🪄 Harry Potter — Wizarding.
 *
 * Not a new palette: this *is* the Library's reading room, promoted to a theme.
 * Deep ink-blue ground, warm gold accent, parchment text. The magic is in the
 * palette and nothing else — it has to survive being looked at for eight hours.
 */
const harryPotter: MovieTheme = {
  id: "harry-potter",
  name: "Harry Potter",
  subtitle: "Wizarding",
  description: "Deep navy and burgundy, antique gold — the Library's own light.",
  mood: "Deep navy background with an antique gold accent",
  scheme: "dark",
  tokens: {
    background: HP.bg,
    surface: HP.surface,
    surfaceElevated: HP.card,

    textPrimary: HP.fg,
    /* Between parchment and muted: the Library has no such step, so it is
       mixed rather than invented, which keeps it on the same line. */
    textSecondary: mix(HP.fg, HP.muted, 0.28),
    textMuted: HP.muted,

    border: alpha(HP.gold, 0.18),
    borderStrong: alpha(HP.gold, 0.34),

    accent: HP.gold,
    accentHover: lighten(HP.gold, 0.22),
    accentSubtle: alpha(HP.gold, 0.12),
    /* Gold is a light accent, so what sits on it is the ink, not the page. */
    accentContrast: HP.ink,

    /* The house colours, pulled far enough forward to read as status on a dark
       ground — an emerald that works as a background does not work as a tick. */
    success: mix(HP.emerald, "#7fd8b8", 0.3),
    warning: HP.candle,
    /* Burgundy rather than a plain red — one of the three colours the house
       palette is built from, doing its work here. */
    danger: "#c25b6b",

    shadow: "rgba(0, 0, 0, 0.55)",
  },
  atmosphere: paperAtmosphere(HP.gold, {
    light: HP.candle,
    fill: HP.gold,
    edge: HP.gold,
    grain: 2,
  }),
};

/**
 * 🦸 Marvel — Superhero.
 *
 * Charcoal, and one red doing all the shouting. The metallic note is in the
 * edge rather than the fill: hairlines and highlights are cool steel, which is
 * what keeps a red this saturated from reading as an alert banner.
 */
const marvel: MovieTheme = {
  id: "marvel",
  name: "Marvel",
  subtitle: "Superhero",
  description: "Charcoal and deep red, with muted blue and a metallic hairline.",
  mood: "Charcoal background with a deep red accent",
  scheme: "dark",
  tokens: {
    background: "#111214",
    surface: "#191b1f",
    surfaceElevated: "#212429",

    textPrimary: "#f1f2f4",
    textSecondary: "#c3c7ce",
    textMuted: "#8b919b",

    border: alpha("#e0555c", 0.18),
    borderStrong: alpha("#e0555c", 0.34),

    accent: "#e0555c",
    accentHover: "#ec7178",
    accentSubtle: alpha("#e0555c", 0.13),
    accentContrast: "#111214",

    success: "#5aa88c",
    warning: "#d6a45a",
    danger: "#e0555c",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: metalAtmosphere("#e0555c", { light: "#e0555c", edge: "#c8d0dc" }),
};

/**
 * 🌑 DC — Dark Universe.
 *
 * Colder and emptier than Marvel, and darker at the ground. The accent is steel
 * rather than a colour — silver-blue, the light off a rain-slicked street.
 */
const dc: MovieTheme = {
  id: "dc",
  name: "DC",
  subtitle: "Dark Universe",
  description: "Near-black and graphite, lit by steel blue and muted silver.",
  mood: "Near-black background with a steel blue accent",
  scheme: "dark",
  tokens: {
    background: "#08090b",
    surface: "#121417",
    surfaceElevated: "#1a1d22",

    textPrimary: "#eceef1",
    textSecondary: "#c0c5cd",
    textMuted: "#868d97",

    border: alpha("#7fa3cc", 0.18),
    borderStrong: alpha("#7fa3cc", 0.34),

    accent: "#7fa3cc",
    accentHover: "#9bb9dc",
    accentSubtle: alpha("#7fa3cc", 0.13),
    accentContrast: "#08090b",

    success: "#66a189",
    warning: "#c4a163",
    danger: "#c4666a",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: deepAtmosphere("#7fa3cc", { edge: "#b9c4d2" }),
};

/**
 * 🌌 Interstellar — Cosmic.
 *
 * Navy left out in the cold, and one blue doing all the work. The restraint is
 * the reference: a single muted blue that never appears twice on one screen if
 * it can be helped. No stars, no planets, no galaxy.
 */
const interstellar: MovieTheme = {
  id: "interstellar",
  name: "Interstellar",
  subtitle: "Cosmic",
  description: "Cold navy, soft grey surfaces, one restrained blue.",
  mood: "Deep navy background with a muted blue accent",
  scheme: "dark",
  tokens: {
    background: "#0a0e16",
    surface: "#111825",
    surfaceElevated: "#182031",

    textPrimary: "#e7edf6",
    textSecondary: "#b2bfd1",
    textMuted: "#7c8a9e",

    border: "rgba(140, 172, 214, 0.14)",
    borderStrong: "rgba(140, 172, 214, 0.3)",

    accent: "#6f9fd8",
    accentHover: "#8bb6e8",
    accentSubtle: "rgba(111, 159, 216, 0.13)",
    accentContrast: "#06101c",

    success: "#4f9d87",
    warning: "#d8a45c",
    danger: "#cf6a5f",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: deepAtmosphere("#6f9fd8"),
};

/**
 * 🌠 Star Wars — Galactic.
 *
 * The blue is a sabre held a long way off: muted well past the film's own, and
 * used once per screen. Everything else is the black between things.
 */
const starWars: MovieTheme = {
  id: "star-wars",
  name: "Star Wars",
  subtitle: "Galactic",
  description: "Near-black and charcoal, a muted blue, soft white type.",
  mood: "Near-black background with a muted blue accent",
  scheme: "dark",
  tokens: {
    background: "#0a0a0c",
    surface: "#141518",
    surfaceElevated: "#1c1e22",

    textPrimary: "#f2f3f5",
    textSecondary: "#c4c8ce",
    textMuted: "#888d95",

    border: alpha("#7fa9d6", 0.18),
    borderStrong: alpha("#7fa9d6", 0.34),

    accent: "#7fa9d6",
    accentHover: "#9cbfe4",
    accentSubtle: alpha("#7fa9d6", 0.13),
    accentContrast: "#0a0a0c",

    success: "#6aa88f",
    warning: "#cfa860",
    danger: "#cc6259",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: deepAtmosphere("#7fa9d6"),
};

/**
 * 🗡️ The Lord of the Rings — Middle-earth.
 *
 * Green so dark it reads as brown at the corners, with gold used the way the
 * films use it: sparingly, and on an edge.
 */
const lordOfTheRings: MovieTheme = {
  id: "lotr",
  name: "Lord of the Rings",
  subtitle: "Middle-earth",
  description: "Forest green and dark brown, with antique gold on the edges.",
  mood: "Dark forest green background with an antique gold accent",
  scheme: "dark",
  tokens: {
    background: "#0e120e",
    surface: "#161b16",
    surfaceElevated: "#1e241d",

    textPrimary: "#ece7db",
    textSecondary: "#c3bdad",
    textMuted: "#948d7d",

    border: alpha("#c9a961", 0.18),
    borderStrong: alpha("#c9a961", 0.34),

    accent: "#c9a961",
    accentHover: "#dcc084",
    accentSubtle: alpha("#c9a961", 0.13),
    accentContrast: "#0e120e",

    success: "#63a37c",
    warning: "#c9a961",
    danger: "#c06a56",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: paperAtmosphere("#c9a961", { light: "#c9a961", fill: "#3d6b45", grain: 2.2 }),
};

/**
 * 🏛️ Dune — Desert.
 *
 * The one light theme in the set, and the reason `scheme` exists on the
 * contract at all. Sand for the page, a warmer sand for the cards, and text in
 * the brown-black of shadow rather than in true black — nothing in a desert is
 * pure black, and a screen that uses one reads as a spreadsheet.
 */
const dune: MovieTheme = {
  id: "dune",
  name: "Dune",
  subtitle: "Desert",
  description: "Warm sand, shadow-brown type, muted bronze.",
  mood: "Warm sand background with a muted bronze accent",
  scheme: "light",
  tokens: {
    background: "#f1e8d9",
    surface: "#f9f3e8",
    surfaceElevated: "#fdf9f1",

    textPrimary: "#2b2318",
    textSecondary: "#564936",
    /* Darkened from the first pass: muted is real prose in this application,
       and the warmer value it started on only reached 3.4:1 on sand. */
    textMuted: "#6b5e4b",

    border: "rgba(94, 72, 40, 0.18)",
    borderStrong: "rgba(94, 72, 40, 0.34)",

    /* Bronze, taken a step down so text on a filled button clears 4.5:1 — a
       light accent with light text on it is the usual way a warm theme fails
       contrast. */
    accent: "#8a5e28",
    accentHover: "#9f6f34",
    accentSubtle: "rgba(138, 94, 40, 0.12)",
    accentContrast: "#fdf9f1",

    success: "#4f7a52",
    warning: "#9c6f26",
    danger: "#a54b3a",

    /* Barely there. A dark shadow on sand reads as dirt, not depth. */
    shadow: "rgba(94, 72, 40, 0.16)",
  },
  atmosphere: paperAtmosphere("#8a5e28", {
    light: "#ffffff",
    fill: "#8a5e28",
    edge: "#ffffff",
    grain: 3,
  }),
};

/**
 * 🦕 Jurassic Park — Wilderness.
 *
 * Jungle at dusk. Amber does the accenting — the colour of the film's own
 * signage — against green and dark olive. Warmer and wetter than Middle-earth,
 * which is the only thing separating two themes that would otherwise be the
 * same idea.
 */
const jurassicPark: MovieTheme = {
  id: "jurassic-park",
  name: "Jurassic Park",
  subtitle: "Wilderness",
  description: "Deep forest green and charcoal, cut with muted amber.",
  mood: "Deep forest green background with a muted amber accent",
  scheme: "dark",
  tokens: {
    background: "#0d1210",
    surface: "#141a16",
    surfaceElevated: "#1c231d",

    textPrimary: "#e9ece7",
    textSecondary: "#bfc5bc",
    textMuted: "#8b9389",

    border: alpha("#d9a441", 0.18),
    borderStrong: alpha("#d9a441", 0.34),

    accent: "#d9a441",
    accentHover: "#e7bb69",
    accentSubtle: alpha("#d9a441", 0.13),
    accentContrast: "#0d1210",

    success: "#5fa377",
    warning: "#d9a441",
    danger: "#c4685a",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: paperAtmosphere("#d9a441", { light: "#d9a441", fill: "#2f5c3d", grain: 2 }),
};

/**
 * 🟩 The Matrix — Digital.
 *
 * The one theme where restraint matters most: phosphor green is a colour that
 * wants to become a costume. So it is muted well below the film's, used only as
 * the accent, and set on true black with graphite surfaces — a terminal, not a
 * screensaver.
 */
const matrix: MovieTheme = {
  id: "matrix",
  name: "The Matrix",
  subtitle: "Digital",
  description: "Black and dark green, graphite surfaces, a single terminal accent.",
  mood: "Black background with a muted terminal green accent",
  scheme: "dark",
  tokens: {
    background: "#050705",
    surface: "#0d110d",
    surfaceElevated: "#141a14",

    textPrimary: "#dbe6db",
    textSecondary: "#a8b8a8",
    textMuted: "#7d8b7d",

    border: alpha("#4fbf7f", 0.18),
    borderStrong: alpha("#4fbf7f", 0.34),

    accent: "#4fbf7f",
    accentHover: "#74d29c",
    accentSubtle: alpha("#4fbf7f", 0.13),
    accentContrast: "#050705",

    success: "#4fbf7f",
    warning: "#c2a95e",
    danger: "#c46a63",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: metalAtmosphere("#4fbf7f", { light: "#4fbf7f", edge: "#7fbf95" }),
};

/**
 * 🥂 James Bond — 007.
 *
 * Black tie. Neutral black, charcoal surfaces and champagne on the edges —
 * warmer than Gotham's steel and colder than the Library's candlelight, which
 * is the whole distance between a dinner jacket and a library.
 */
const jamesBond: MovieTheme = {
  id: "bond",
  name: "James Bond",
  subtitle: "007",
  description: "Black and charcoal, with champagne gold and a tailored edge.",
  mood: "Black background with a champagne gold accent",
  scheme: "dark",
  tokens: {
    background: "#0a0a0a",
    surface: "#141414",
    surfaceElevated: "#1c1c1c",

    textPrimary: "#f0efec",
    textSecondary: "#c4c2bc",
    textMuted: "#8c8a84",

    border: alpha("#cbb27c", 0.18),
    borderStrong: alpha("#cbb27c", 0.34),

    accent: "#cbb27c",
    accentHover: "#dcc79a",
    accentSubtle: alpha("#cbb27c", 0.13),
    accentContrast: "#0a0a0a",

    success: "#69a68b",
    warning: "#cbb27c",
    danger: "#c26a62",

    shadow: "rgba(0, 0, 0, 0.6)",
  },
  atmosphere: metalAtmosphere("#cbb27c", { light: "#cbb27c", edge: "#d8c9a4" }),
};

/**
 * 🦇 Dark Knight — Gotham.
 *
 * Almost black, and the accent is not a colour so much as a temperature: steel,
 * blue-grey, the light off wet concrete. The one thing this theme spends is
 * *contrast*. Written and held back on the web because it sits close to DC and
 * Bond; kept in the catalogue here for the same reason.
 */
const darkKnight: MovieTheme = {
  id: "dark-knight",
  name: "Dark Knight",
  subtitle: "Gotham",
  description: "Near-black charcoal, steel accent, hard type.",
  mood: "Almost black background with a steel blue-grey accent",
  scheme: "dark",
  tokens: {
    background: "#08090a",
    surface: "#121316",
    surfaceElevated: "#1b1d21",

    textPrimary: "#f4f5f7",
    textSecondary: "#c3c7cd",
    textMuted: "#83878e",

    /* Neutral rather than tinted: a coloured hairline would warm a room whose
       whole character is that it is not warm. */
    border: "rgba(255, 255, 255, 0.09)",
    borderStrong: "rgba(255, 255, 255, 0.2)",

    accent: "#8fa4ba",
    accentHover: "#abbdd0",
    accentSubtle: "rgba(143, 164, 186, 0.13)",
    accentContrast: "#08090a",

    success: "#6aa88f",
    warning: "#c9a46a",
    danger: "#c96a63",

    shadow: "rgba(0, 0, 0, 0.7)",
  },
  atmosphere: metalAtmosphere("#8fa4ba", { edge: "#ffffff" }),
};

/**
 * Every theme that has been written. Authored is not the same as shipped — see
 * `RELEASED`. A theme in the catalogue but not the release costs nothing.
 */
const CATALOGUE: MovieTheme[] = [
  harryPotter,
  marvel,
  dc,
  interstellar,
  starWars,
  lordOfTheRings,
  dune,
  jurassicPark,
  matrix,
  jamesBond,
  darkKnight,
];

/**
 * What ships, and in what order.
 *
 * The order is the order of the list, and it alternates deliberately rather
 * than grouping: two dark-blue themes side by side read as one theme rendered
 * twice, so warm and cool take turns.
 */
const RELEASED: ThemeId[] = [
  "harry-potter",
  "marvel",
  "dc",
  "interstellar",
  "star-wars",
  "lotr",
  "dune",
  "jurassic-park",
  "matrix",
  "bond",
];

const CATALOGUE_BY_ID = new Map(CATALOGUE.map((theme) => [theme.id, theme]));

export const MOVIE_THEMES: MovieTheme[] = RELEASED.map((id) => {
  const theme = CATALOGUE_BY_ID.get(id);
  // A released id with no theme behind it would ship an empty row and a
  // selectable option that paints nothing. Better to fail at import.
  if (!theme) throw new Error(`Released theme "${id}" is not in the catalogue`);
  return theme;
});

const BY_ID = new Map(MOVIE_THEMES.map((theme) => [theme.id, theme]));

export function themeById(id: string): MovieTheme | undefined {
  return BY_ID.get(id as ThemeId);
}

export function isThemeId(value: unknown): value is ThemeId {
  return value === "default" || (typeof value === "string" && BY_ID.has(value as ThemeId));
}
