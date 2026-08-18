import { createApiClient, qs } from "@/core/api/client";

import type {
  CountdownEvent,
  CountdownListParams,
  CreateCountdownInput,
  UpdateCountdownInput,
} from "./types";

const request = createApiClient("countdown");

export const countdownApi = {
  list: (params: CountdownListParams = {}, signal?: AbortSignal) =>
    request<CountdownEvent[]>(`/api/countdown${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<CountdownEvent>(`/api/countdown/${id}`, { signal }),

  create: (data: CreateCountdownInput) =>
    request<CountdownEvent>("/api/countdown", { method: "POST", body: data }),

  update: (id: string, data: UpdateCountdownInput) =>
    request<CountdownEvent>(`/api/countdown/${id}`, {
      method: "PATCH",
      body: data,
    }),

  remove: (id: string) =>
    request<void>(`/api/countdown/${id}`, { method: "DELETE" }),
};
