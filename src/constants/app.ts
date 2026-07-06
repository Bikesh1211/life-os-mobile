export const APP_NAME = "Life OS";
export const APP_NAME_SHORT = "Lio";
export const APP_TAGLINE = "Design the Life You Want.";

export const ROUTES = {
  HOME: "/",
  FINANCE: "/finance",
  QUICK_NOTE: "/quick-note",
  TIMELINE: "/timeline",
  MUSIC: "/music",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];