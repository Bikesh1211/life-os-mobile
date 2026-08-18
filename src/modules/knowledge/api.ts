import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateKnowledgeInput,
  KnowledgeEntry,
  KnowledgeListParams,
  UpdateKnowledgeInput,
} from "./types";

const request = createApiClient("knowledge");

export const knowledgeApi = {
  list: (params: KnowledgeListParams = {}, signal?: AbortSignal) =>
    request<KnowledgeEntry[]>(`/api/knowledge${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<KnowledgeEntry>(`/api/knowledge/${id}`, { signal }),

  create: (data: CreateKnowledgeInput) =>
    request<KnowledgeEntry>("/api/knowledge", { method: "POST", body: data }),

  update: (id: string, data: UpdateKnowledgeInput) =>
    request<KnowledgeEntry>(`/api/knowledge/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) =>
    request<void>(`/api/knowledge/${id}`, { method: "DELETE" }),
};
