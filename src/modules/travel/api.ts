import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateTripInput,
  Trip,
  TripListParams,
  UpdateTripInput,
} from "./types";

const request = createApiClient("travel");

export const tripsApi = {
  list: (params: TripListParams = {}, signal?: AbortSignal) =>
    request<Trip[]>(`/api/travel/trips${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Trip>(`/api/travel/trips/${id}`, { signal }),

  create: (data: CreateTripInput) =>
    request<Trip>("/api/travel/trips", { method: "POST", body: data }),

  update: (id: string, data: UpdateTripInput) =>
    request<Trip>(`/api/travel/trips/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) =>
    request<void>(`/api/travel/trips/${id}`, { method: "DELETE" }),
};
