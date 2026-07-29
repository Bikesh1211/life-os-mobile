import { createApiClient } from "@/core/api/client";

import type {
  SectionContent,
  SectionType,
  StrategySection,
  StrategyVersion,
} from "./types";

const request = createApiClient("strategy");

export const strategyApi = {
  /** Every section in one call — what the screen loads on open. */
  all: (signal?: AbortSignal) =>
    request<StrategySection[]>("/api/strategy", { signal }),

  sections: (sectionType: SectionType, signal?: AbortSignal) =>
    request<StrategySection[]>(`/api/strategy/sections/${sectionType}`, { signal }),

  /** POST upserts for single-row section types and appends for list ones. */
  save: (sectionType: SectionType, content: SectionContent) =>
    request<StrategySection>(`/api/strategy/sections/${sectionType}`, {
      method: "POST",
      body: { content },
    }),

  update: (sectionType: SectionType, id: string, content: SectionContent) =>
    request<StrategySection>(`/api/strategy/sections/${sectionType}/${id}`, {
      method: "PATCH",
      body: { content },
    }),

  remove: (sectionType: SectionType, id: string) =>
    request<void>(`/api/strategy/sections/${sectionType}/${id}`, {
      method: "DELETE",
    }),

  versions: (signal?: AbortSignal) =>
    request<StrategyVersion[]>("/api/strategy/versions", { signal }),

  saveVersion: (summary?: string) =>
    request<StrategyVersion>("/api/strategy/versions", {
      method: "POST",
      body: { summary },
    }),

  restoreVersion: (id: string) =>
    request<StrategySection[]>(`/api/strategy/versions/${id}/restore`, {
      method: "POST",
    }),
};
