import { Platform } from "react-native";

export type ReaderTheme = "light" | "sepia" | "dark" | "oled" | "paper" | "cream";

export type ReaderColors = {
  bg: string;
  text: string;
  muted: string;
  border: string;
};

export const READER_THEMES: Record<ReaderTheme, ReaderColors> = {
  light: { bg: "#ffffff", text: "#1a1a1a", muted: "#6b7280", border: "#e5e7eb" },
  sepia: { bg: "#f5e6c8", text: "#5b4636", muted: "#8b7355", border: "#d4c5a9" },
  dark: { bg: "#1a1a2e", text: "#e0e0e0", muted: "#9ca3af", border: "#2d2d44" },
  oled: { bg: "#000000", text: "#e0e0e0", muted: "#6b7280", border: "#1f1f1f" },
  paper: { bg: "#f0ece4", text: "#3d3229", muted: "#8b7d6b", border: "#ddd6c8" },
  cream: { bg: "#faf3e0", text: "#4a3b32", muted: "#8b7d6b", border: "#e8dcc8" },
};

export const THEME_ORDER: ReaderTheme[] = [
  "light",
  "sepia",
  "dark",
  "oled",
  "paper",
  "cream",
];

export function themeLabel(theme: ReaderTheme): string {
  return theme.charAt(0).toUpperCase() + theme.slice(1);
}

/**
 * The web picks fonts from a CSS stack; native needs a real installed family
 * per platform, so each option resolves differently. `undefined` means "let the
 * platform pick", which is how the System option stays truly native.
 */
export type ReaderFont = {
  id: string;
  label: string;
  family: string | undefined;
};

export const READER_FONTS: ReaderFont[] = [
  {
    id: "georgia",
    label: "Georgia",
    family: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
  },
  {
    id: "palatino",
    label: "Palatino",
    family: Platform.select({
      ios: "Palatino",
      android: "serif",
      default: "Palatino, Georgia, serif",
    }),
  },
  {
    id: "times",
    label: "Times",
    family: Platform.select({
      ios: "Times New Roman",
      android: "serif",
      default: '"Times New Roman", Times, serif',
    }),
  },
  {
    id: "system",
    label: "System",
    family: Platform.select({
      ios: undefined,
      android: undefined,
      default: "system-ui, sans-serif",
    }),
  },
  {
    id: "mono",
    label: "Mono",
    family: Platform.select({
      ios: "Menlo",
      android: "monospace",
      default: "ui-monospace, SFMono-Regular, monospace",
    }),
  },
];

export function resolveFont(fontId: string): string | undefined {
  return (READER_FONTS.find((f) => f.id === fontId) ?? READER_FONTS[0]).family;
}

export const FONT_SIZE_RANGE = { min: 12, max: 36, step: 2 };
export const LINE_HEIGHT_RANGE = { min: 1.2, max: 2.4, step: 0.1 };
export const PAGE_WIDTH_RANGE = { min: 600, max: 900, step: 20 };

export type ReaderSettings = {
  theme: ReaderTheme;
  fontId: string;
  fontSize: number;
  lineHeight: number;
  /** Max column width. Only bites on tablets and web; phones are narrower. */
  pageWidth: number;
  sortOrder: "asc" | "desc";
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: "sepia",
  fontId: "georgia",
  fontSize: 16,
  lineHeight: 1.8,
  pageWidth: 720,
  sortOrder: "asc",
};

/** Same keys the web reader persists under, so the two stay recognisable. */
export const READER_STORAGE_KEYS: Record<keyof ReaderSettings, string> = {
  theme: "life-os:journal-reader-theme",
  fontId: "life-os:journal-reader-font-family",
  fontSize: "life-os:journal-reader-font-size",
  lineHeight: "life-os:journal-reader-line-height",
  pageWidth: "life-os:journal-reader-page-width",
  sortOrder: "life-os:journal-book-sort",
};
