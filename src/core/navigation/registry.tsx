import {
  MessageSquarePlus,
  Settings,
  Shield,
  User,
  type LucideIcon,
} from "lucide-react-native";
import type { ReactNode } from "react";

import { navigation, type NavGroup, type NavItem } from "./navigation.config";

/**
 * Routes that actually exist in the mobile app. The shared navigation config
 * describes the full web product, much of which is not ported yet — anything
 * missing here is shown as "coming soon" rather than linking into a dead end.
 *
 * Add a route here as soon as its screen lands.
 */
export const IMPLEMENTED_ROUTES = new Set<string>([
  "/",
  "/countdown",
  "/discipline",
  "/feedback",
  "/finance",
  "/gamification",
  "/goals",
  "/habits",
  "/integrity",
  "/journal",
  "/knowledge",
  "/library",
  "/movies",
  "/music",
  "/notes",
  "/pages",
  "/profile",
  "/settings",
  "/strategy",
  "/tasks",
  "/timeline",
  "/travel",
  "/travel/explore",
]);

export function isRouteAvailable(route: string): boolean {
  return IMPLEMENTED_ROUTES.has(route);
}

/**
 * The short list the sidebar shows, in order. Everything else stays reachable
 * through search and Browse all pages, so this can stay scannable.
 */
export const PRIMARY_FEATURE_IDS: string[] = [
  "dashboard",
  "journal",
  "tasks",
  "habits",
  "goals",
  "finance",
  "knowledge",
  "timeline",
];

/**
 * Extra words that should match an item even though they appear in neither its
 * label nor its description — what you would actually type looking for it.
 */
export const SEARCH_ALIASES: Record<string, string[]> = {
  dashboard: ["home", "overview", "start"],
  journal: ["diary", "write", "reflection", "entries", "book", "reader"],
  quick_note: ["notes", "capture", "scratch", "memo"],
  tasks: ["todo", "to do", "checklist"],
  habits: ["streak", "daily"],
  goals: ["objectives", "targets", "okr"],
  finance: ["money", "budget", "spending", "expenses", "accounts", "subscriptions"],
  knowledge: ["vault", "wiki", "reference"],
  timeline: ["story", "history", "activity"],
  countdown: ["events", "days until", "timer"],
  gamification: ["xp", "level", "badges", "achievements", "rewards", "trophy"],
  integrity: ["commitments", "promises", "accountability"],
  discipline: ["consistency", "streak", "accountability", "levels"],
  strategy: ["operating manual", "values", "principles", "vision", "manual"],
  movies: ["films", "watchlist", "cinema", "tv", "anime"],
  music: ["songs", "albums", "artists", "listening"],
  travel: ["trips", "places", "journeys"],
  career: ["work", "job", "applications"],
  network: ["people", "contacts", "relationships"],
  wellness: ["health", "self care"],
  routines: ["daily plan", "planner", "schedule"],
  feedback: ["support", "bug", "suggestion", "report", "contact"],
  profile: ["account", "me"],
  settings: ["preferences", "config", "options"],
};

export type FlatNavItem = {
  id: string;
  featureId: string;
  label: string;
  description: string;
  route: string;
  groupLabel: string;
  parentLabel?: string;
  keywords: string[];
  available: boolean;
  icon: (props: {
    size?: number;
    color?: string;
    strokeWidth?: number;
  }) => ReactNode;
};

/**
 * Mobile-only destinations. These have no entry in the shared web navigation
 * config but are real screens here, so search and Browse should find them.
 */
const EXTRA_ITEMS: {
  featureId: string;
  label: string;
  description: string;
  route: string;
  groupLabel: string;
  icon: LucideIcon;
}[] = [
  {
    featureId: "discipline",
    label: "Discipline",
    description: "Daily accountability & levels",
    route: "/discipline",
    groupLabel: "Life Management",
    icon: Shield,
  },
  {
    featureId: "profile",
    label: "Profile",
    description: "Your stats, streaks & badges",
    route: "/profile",
    groupLabel: "Account",
    icon: User,
  },
  {
    featureId: "settings",
    label: "Settings",
    description: "App preferences",
    route: "/settings",
    groupLabel: "Account",
    icon: Settings,
  },
  {
    featureId: "feedback",
    label: "Feedback",
    description: "Report a bug or share an idea",
    route: "/feedback",
    groupLabel: "Account",
    icon: MessageSquarePlus,
  },
];

function toFlat(
  item: NavItem,
  groupLabel: string,
  parentLabel?: string,
): FlatNavItem {
  const Icon = item.icon;
  return {
    id: `${item.featureId}:${item.route}`,
    featureId: item.featureId,
    label: item.label,
    description: parentLabel
      ? `${parentLabel} · ${groupLabel}`
      : item.description || groupLabel,
    route: item.route,
    groupLabel,
    parentLabel,
    keywords: SEARCH_ALIASES[item.featureId] ?? [],
    available: isRouteAvailable(item.route),
    icon: (props) => (
      <Icon
        size={props.size ?? 18}
        color={props.color}
        strokeWidth={props.strokeWidth}
      />
    ),
  };
}

function flatten(groups: NavGroup[]): FlatNavItem[] {
  const result: FlatNavItem[] = [];
  const seen = new Set<string>();

  const push = (item: NavItem, groupLabel: string, parentLabel?: string) => {
    if (!item.route) return;
    const flat = toFlat(item, groupLabel, parentLabel);
    // The config lists a couple of entries twice (Brain and Ideas share a route).
    if (seen.has(flat.id)) return;
    seen.add(flat.id);
    result.push(flat);
  };

  for (const group of groups) {
    if (group.label === "Favorites") continue;
    for (const item of group.items) {
      push(item, group.label);
      for (const child of item.children ?? []) {
        push(child, group.label, item.label);
      }
    }
  }

  for (const extra of EXTRA_ITEMS) {
    const Icon = extra.icon;
    const id = `${extra.featureId}:${extra.route}`;
    if (seen.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      featureId: extra.featureId,
      label: extra.label,
      description: extra.description,
      route: extra.route,
      groupLabel: extra.groupLabel,
      keywords: SEARCH_ALIASES[extra.featureId] ?? [],
      available: isRouteAvailable(extra.route),
      icon: (props) => (
        <Icon
          size={props.size ?? 18}
          color={props.color}
          strokeWidth={props.strokeWidth}
        />
      ),
    });
  }

  return result;
}

export const ALL_NAV_ITEMS: FlatNavItem[] = flatten(navigation);

/** Only what can actually be opened — what search and the sidebar offer. */
export const AVAILABLE_NAV_ITEMS: FlatNavItem[] = ALL_NAV_ITEMS.filter(
  (item) => item.available,
);

export const PRIMARY_NAV_ITEMS: FlatNavItem[] = PRIMARY_FEATURE_IDS.map((id) =>
  AVAILABLE_NAV_ITEMS.find((item) => item.featureId === id),
).filter((item): item is FlatNavItem => item !== undefined);

/** Everything grouped, for the Browse all pages screen. */
export function groupNavItems(
  items: FlatNavItem[],
): { group: string; items: FlatNavItem[] }[] {
  const map = new Map<string, FlatNavItem[]>();
  for (const item of items) {
    const list = map.get(item.groupLabel) ?? [];
    list.push(item);
    map.set(item.groupLabel, list);
  }
  return Array.from(map.entries()).map(([group, groupItems]) => ({
    group,
    items: groupItems,
  }));
}
