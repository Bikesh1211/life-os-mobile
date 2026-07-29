export const SECTION_TYPES = [
  "about_me",
  "core_values",
  "life_principles",
  "strengths",
  "weaknesses",
  "long_term_vision",
  "rules",
  "boundaries",
  "energy_patterns",
  "work_style",
  "reflection_notes",
  "review_schedule",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

/** Section content is free-form JSON keyed by the field slugs in SECTION_CONFIG. */
export type SectionContent = Record<string, string | number | boolean>;

export type StrategySection = {
  id: string;
  userId: string;
  sectionType: SectionType;
  content: SectionContent;
  sortOrder: number;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type StrategyVersion = {
  id: string;
  userId: string;
  versionNumber: number;
  summary: string | null;
  wordCount: number;
  createdAt: string;
};

export type FieldType = "text" | "textarea" | "select" | "number";

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
};

/**
 * Single-row sections are one record with many fields; list sections hold a
 * collection of records. The API upserts single-row types on POST.
 */
export type SectionKind = "single" | "list";

export type SectionDef = {
  type: SectionType;
  label: string;
  group: string;
  kind: SectionKind;
  fields: FieldDef[];
  /** List sections only. */
  addLabel?: string;
  emptyMessage?: string;
};

/** The screen shows sections plus two synthetic panels. */
export type StrategyView = SectionType | "dashboard" | "versions";
