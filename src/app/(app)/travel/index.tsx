import { ChevronRight, Compass, Plus, Plane } from "lucide-react-native";
import { Link } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";

import { StatusFilterBar } from "@/modules/travel/components/StatusFilterBar";
import { TripRow } from "@/modules/travel/components/TripRow";
import { TripSheet } from "@/modules/travel/components/TripSheet";
import { SearchBar } from "@/modules/notes/components/SearchBar";

import {
  useCreateTrip,
  useDeleteTrip,
  useTrips,
  useUpdateTrip,
} from "@/modules/travel/queries";
import type { Trip, TripVisibleStatus } from "@/modules/travel/types";
import { P, useColorScheme } from "@/core/theme/runtime";

type StatusFilter = "all" | TripVisibleStatus;

export default function TravelScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = P.textPrimary;
  const muted = P.textMuted;
  const fieldBg = P.surfaceElevated;
  const accent = "#f97316";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const trimmedSearch = search.trim();

  const list = useTrips({
    search: trimmedSearch || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    sortBy: "startDate",
    sortOrder: "asc",
    limit: 100,
  });
  const create = useCreateTrip();
  const update = useUpdateTrip();
  const remove = useDeleteTrip();

  const trips = list.data ?? [];

  const handleEdit = useCallback((trip: Trip) => {
    setEditingTrip(trip);
  }, []);

  const handleDeleteStart = useCallback((id: string) => {
    setDeletingIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDeleted = useCallback(
    (id: string) => {
      setDeletingIds((s) => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
      remove.mutate(id);
    },
    [remove],
  );

  const handleCreate = useCallback(
    async (values: {
      title: string;
      destination: string;
      country: string;
      startDate: string | null;
      endDate: string | null;
      status: TripVisibleStatus;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          destination: values.destination.trim(),
          country: values.country.trim() || undefined,
          startDate: values.startDate ?? undefined,
          endDate: values.endDate ?? undefined,
          status: values.status,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: {
      title: string;
      destination: string;
      country: string;
      startDate: string | null;
      endDate: string | null;
      status: TripVisibleStatus;
    }) => {
      if (!editingTrip) return;
      try {
        await update.mutateAsync({
          id: editingTrip.id,
          data: {
            title: values.title.trim(),
            destination: values.destination.trim(),
            country: values.country.trim() || undefined,
            startDate: values.startDate ?? undefined,
            endDate: values.endDate ?? undefined,
            status: values.status,
          },
        });
        setEditingTrip(null);
      } catch {}
    },
    [editingTrip, update],
  );

  const empty = !list.isLoading && trips.length === 0;

  return (
    <View style={{ flex: 1, paddingTop: contentTop }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 8,
        }}
      >
        <View>
          <Text style={{ fontSize: 20, fontWeight: "700", color: fg }}>
            Travel
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {trips.length === 0
              ? "Plan your first trip"
              : `${trips.length} trip${trips.length !== 1 ? "s" : ""}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New trip"
          onPress={() => setCreateOpen(true)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: isDark ? "rgba(249,115,22,0.18)" : "#ffedd5",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Plus size={16} color={accent} />
          <Text style={{ fontSize: 13, fontWeight: "700", color: accent }}>
            New
          </Text>
        </Pressable>
      </View>

      {/* The door into the archive. Trips are the record; Explore is the room
          you read that record in — the map, the expeditions, the stories. */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <Link href="/travel/explore" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Open the Adventure Archive"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: P.border,
              backgroundColor: P.surface,
            }}
          >
            <Compass size={20} color={accent} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14.5, fontWeight: "700", color: fg }}>
                The Adventure Archive
              </Text>
              <Text style={{ fontSize: 11.5, color: muted }}>
                Map, expeditions, photographs and stories
              </Text>
            </View>
            <ChevronRight size={18} color={muted} />
          </Pressable>
        </Link>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search trips…"
        />
      </View>

      <StatusFilterBar value={statusFilter} onChange={setStatusFilter} />

      {list.isLoading ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="small" color={accent} />
        </View>
      ) : empty ? (
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingBottom: contentBottom + 24,
          }}
          {...scroll}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: fieldBg,
              marginBottom: 12,
            }}
          >
            <Plane size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {trimmedSearch
              ? "No trips match your search"
              : statusFilter !== "all"
                ? "No trips with this status"
                : "No trips yet"}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: muted,
              textAlign: "center",
              marginTop: 6,
              maxWidth: 280,
              lineHeight: 18,
            }}
          >
            {trimmedSearch
              ? "Try a different keyword or clear the filters."
              : statusFilter !== "all"
                ? "Try another status, or add a new trip."
                : "Tap the New button to plan your first trip."}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={list.isFetching}
              onRefresh={() => list.refetch()}
              tintColor={accent}
            />
          }
          {...scroll}
        >
          {trips.map((trip) => (
            <TripRow
              key={trip.id}
              trip={trip}
              onPress={() => handleEdit(trip)}
              onDeleted={handleDeleted}
              deleting={deletingIds.has(trip.id)}
              onDeleteStart={handleDeleteStart}
            />
          ))}
        </ScrollView>
      )}

      <TripSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <TripSheet
        visible={editingTrip !== null}
        onClose={() => setEditingTrip(null)}
        initial={editingTrip}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
