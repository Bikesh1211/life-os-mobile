import {
  Battery,
  Briefcase,
  CalendarClock,
  Compass,
  Eye,
  Fence,
  Frown,
  Heart,
  LayoutDashboard,
  NotebookPen,
  Scale,
  Smile,
  User,
  History,
} from "lucide-react-native";
import type { ComponentType } from "react";

import type { SectionDef, SectionType, StrategyView } from "./types";

type IconType = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export const VIEW_ICONS: Record<string, IconType> = {
  dashboard: LayoutDashboard,
  about_me: User,
  core_values: Heart,
  life_principles: Compass,
  strengths: Smile,
  weaknesses: Frown,
  energy_patterns: Battery,
  long_term_vision: Eye,
  work_style: Briefcase,
  rules: Scale,
  boundaries: Fence,
  reflection_notes: NotebookPen,
  review_schedule: CalendarClock,
  versions: History,
};

export const FALLBACK_VIEW_ICON: IconType = Compass;

/**
 * One description per section, driving both the picker and the editors. Field
 * keys must match the zod schemas the API validates against.
 */
export const SECTIONS: SectionDef[] = [
  {
    type: "about_me",
    label: "About Me",
    group: "Identity",
    kind: "single",
    fields: [
      { key: "fullName", label: "Full Name", type: "text" },
      { key: "personalMission", label: "Personal Mission", type: "textarea" },
      { key: "lifeMotto", label: "Life Motto", type: "text" },
      { key: "biography", label: "Biography", type: "textarea" },
      { key: "currentFocus", label: "Current Focus", type: "textarea" },
      {
        key: "personalIdentityStatement",
        label: "Personal Identity Statement",
        type: "textarea",
      },
    ],
  },
  {
    type: "core_values",
    label: "Core Values",
    group: "Values & Principles",
    kind: "list",
    addLabel: "Add Value",
    emptyMessage: "No values yet. Add your first core value.",
    fields: [
      { key: "name", label: "Value Name", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "whyMatters", label: "Why It Matters", type: "textarea" },
      { key: "examples", label: "Real-Life Examples", type: "textarea" },
    ],
  },
  {
    type: "life_principles",
    label: "Life Principles",
    group: "Values & Principles",
    kind: "list",
    addLabel: "Add Principle",
    emptyMessage: "No principles yet. Add your first life principle.",
    fields: [
      { key: "title", label: "Principle", type: "text" },
      { key: "content", label: "Description", type: "textarea" },
      { key: "category", label: "Category", type: "text" },
    ],
  },
  {
    type: "strengths",
    label: "Strengths",
    group: "Self-Awareness",
    kind: "list",
    addLabel: "Add Strength",
    emptyMessage: "No strengths yet.",
    fields: [
      { key: "title", label: "Strength", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "examples", label: "Examples", type: "textarea" },
      {
        key: "strategy",
        label: "How to Use It More Effectively",
        type: "textarea",
      },
    ],
  },
  {
    type: "weaknesses",
    label: "Weaknesses",
    group: "Self-Awareness",
    kind: "list",
    addLabel: "Add Weakness",
    emptyMessage: "No weaknesses recorded yet.",
    fields: [
      { key: "title", label: "Weakness", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "triggers", label: "Triggers", type: "textarea" },
      {
        key: "improvementStrategy",
        label: "Improvement Strategy",
        type: "textarea",
      },
    ],
  },
  {
    type: "energy_patterns",
    label: "Energy Patterns",
    group: "Self-Awareness",
    kind: "list",
    addLabel: "Add Pattern",
    emptyMessage: "No energy patterns yet.",
    fields: [
      { key: "title", label: "Activity", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "impact",
        label: "Impact",
        type: "select",
        options: [
          { value: "booster", label: "Energy Booster" },
          { value: "drain", label: "Energy Drain" },
        ],
      },
      { key: "rating", label: "Rating (1–10)", type: "number" },
      { key: "frequency", label: "Frequency", type: "text" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    type: "long_term_vision",
    label: "Long-Term Vision",
    group: "Direction",
    kind: "single",
    fields: [
      { key: "career", label: "Career", type: "textarea" },
      { key: "health", label: "Health", type: "textarea" },
      { key: "finance", label: "Finance", type: "textarea" },
      { key: "relationships", label: "Relationships", type: "textarea" },
      { key: "learning", label: "Learning", type: "textarea" },
      { key: "lifestyle", label: "Lifestyle", type: "textarea" },
      { key: "personalGrowth", label: "Personal Growth", type: "textarea" },
      { key: "legacy", label: "Legacy", type: "textarea" },
    ],
  },
  {
    type: "work_style",
    label: "Work Style",
    group: "Direction",
    kind: "single",
    fields: [
      { key: "bestWorkingHours", label: "Best Working Hours", type: "text" },
      { key: "deepWorkDuration", label: "Deep Work Duration", type: "text" },
      {
        key: "preferredMeetingLength",
        label: "Preferred Meeting Length",
        type: "text",
      },
      { key: "communicationStyle", label: "Communication Style", type: "textarea" },
      { key: "learningStyle", label: "Learning Style", type: "textarea" },
      { key: "planningStyle", label: "Planning Style", type: "textarea" },
      { key: "focusEnvironment", label: "Focus Environment", type: "textarea" },
      {
        key: "collaborationPreference",
        label: "Collaboration Preference",
        type: "textarea",
      },
      {
        key: "remoteOfficePreference",
        label: "Remote / Office Preference",
        type: "text",
      },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    type: "rules",
    label: "Rules",
    group: "Rules & Boundaries",
    kind: "list",
    addLabel: "Add Rule",
    emptyMessage: "No rules yet. Add your first rule.",
    fields: [
      { key: "title", label: "Rule", type: "text" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "decision", label: "Decision" },
          { value: "behavior", label: "Behavior" },
          { value: "boundary", label: "Boundary" },
          { value: "ritual", label: "Ritual" },
        ],
      },
      { key: "examples", label: "Examples", type: "textarea" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    type: "boundaries",
    label: "Boundaries",
    group: "Rules & Boundaries",
    kind: "single",
    fields: [
      { key: "workingHours", label: "Working Hours", type: "text" },
      { key: "communicationRules", label: "Communication Rules", type: "textarea" },
      { key: "availability", label: "Availability", type: "textarea" },
      { key: "privacy", label: "Privacy", type: "textarea" },
      { key: "familyTime", label: "Family Time", type: "textarea" },
      { key: "restTime", label: "Rest Time", type: "textarea" },
      { key: "socialMediaLimits", label: "Social Media Limits", type: "textarea" },
      { key: "phoneUsage", label: "Phone Usage", type: "textarea" },
      { key: "notificationRules", label: "Notification Rules", type: "textarea" },
    ],
  },
  {
    type: "reflection_notes",
    label: "Reflection Notes",
    group: "Reflection",
    kind: "list",
    addLabel: "Add Note",
    emptyMessage: "No reflection notes yet.",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "content", label: "Notes", type: "textarea" },
    ],
  },
  {
    type: "review_schedule",
    label: "Review Schedule",
    group: "Settings",
    kind: "single",
    fields: [
      {
        key: "frequency",
        label: "Frequency",
        type: "select",
        options: [
          { value: "weekly", label: "Weekly" },
          { value: "monthly", label: "Monthly" },
          { value: "quarterly", label: "Quarterly" },
          { value: "yearly", label: "Yearly" },
        ],
      },
      { key: "lastReviewDate", label: "Last Review", type: "text" },
      { key: "nextReviewDate", label: "Next Review", type: "text" },
    ],
  },
];

export const SECTION_BY_TYPE: Record<SectionType, SectionDef> = Object.fromEntries(
  SECTIONS.map((s) => [s.type, s]),
) as Record<SectionType, SectionDef>;

/** Picker order, grouped the way the web sidebar groups them. */
export const VIEW_ORDER: { group: string; views: StrategyView[] }[] = [
  { group: "Overview", views: ["dashboard"] },
  { group: "Identity", views: ["about_me"] },
  { group: "Values & Principles", views: ["core_values", "life_principles"] },
  {
    group: "Self-Awareness",
    views: ["strengths", "weaknesses", "energy_patterns"],
  },
  { group: "Direction", views: ["long_term_vision", "work_style"] },
  { group: "Rules & Boundaries", views: ["rules", "boundaries"] },
  { group: "Reflection", views: ["reflection_notes"] },
  { group: "Settings", views: ["review_schedule", "versions"] },
];

export const VIEW_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  versions: "Version History",
  ...Object.fromEntries(SECTIONS.map((s) => [s.type, s.label])),
};

/** The web's completion denominator. */
export const TOTAL_SECTIONS = 11;
