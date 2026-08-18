import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { tripsApi } from "./api";
import type {
  CreateTripInput,
  TripListParams,
  UpdateTripInput,
} from "./types";

export const tripsKeys = {
  all: ["travel-trips"] as const,
  list: (params: TripListParams) => [...tripsKeys.all, "list", params] as const,
  trip: (id: string) => [...tripsKeys.all, "trip", id] as const,
};

export function useTrips(params: TripListParams = {}) {
  return useQuery({
    queryKey: tripsKeys.list(params),
    queryFn: ({ signal }) => tripsApi.list(params, signal),
    ...cache("standard"),
  });
}

export function useTrip(id: string | null) {
  return useQuery({
    queryKey: id ? tripsKeys.trip(id) : ["travel-trips", "trip", "idle"],
    queryFn: ({ signal }) =>
      id ? tripsApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

function useInvalidateTrips() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: tripsKeys.all });
  };
}

export function useCreateTrip() {
  const invalidate = useInvalidateTrips();
  return useMutation({
    mutationFn: (data: CreateTripInput) => tripsApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateTrip() {
  const invalidate = useInvalidateTrips();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTripInput }) =>
      tripsApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteTrip() {
  const invalidate = useInvalidateTrips();
  return useMutation({
    mutationFn: (id: string) => tripsApi.remove(id),
    onSuccess: invalidate,
  });
}
