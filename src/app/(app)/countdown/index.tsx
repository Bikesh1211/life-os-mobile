import { useRouter } from "expo-router";
import { Hourglass, Plus } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { useScreenRefresh } from "@/core/hooks/use-screen-refresh";

import { CountdownActionSheet } from "@/modules/countdown/components/CountdownActionSheet";
import { CountdownCard } from "@/modules/countdown/components/CountdownCard";
import { CountdownSheet } from "@/modules/countdown/components/CountdownSheet";
import { FilterBar } from "@/modules/countdown/components/FilterBar";
import { ACCENT } from "@/modules/countdown/constants";
import { useCountdownTick } from "@/modules/countdown/hooks/useCountdownTick";
import {
  countdownKeys,
  useCountdownEvents,
  useCreateCountdownEvent,
  useDeleteCountdownEvent,
  useUpdateCountdownEvent,
} from "@/modules/countdown/queries";
import type {
  CountdownEvent,
  CountdownFilter,
  CountdownFormValues,
  UpdateCountdownInput,
} from "@/modules/countdown/types";
import { toCountdownPayload } from "@/modules/countdown/utils";

/** Cards show days/hours/minutes/seconds, so tick every second. */
const TICK_MS = 1000;
const ALL_FILTERS: CountdownFilter[] = [
  "upcoming",
  "favorites",
  "completed",
  "archived",
  "all",
];

function isPast(event: CountdownEvent, now: number): boolean {
  return new Date(event.targetDate).getTime() <= now;
}

function matchesFilter(
  event: CountdownEvent,
  filter: CountdownFilter,
  now: number,
): boolean {
  const archived = event.status === "archived" || event.isArchived;
  switch (filter) {
    case "upcoming":
      return (
        event.status === "pending" && !archived && !isPast(event, now)
      );
    case "favorites":
      return event.isFavorited && !archived;
    case "completed":
      return event.status === "completed";
    case "archived":
      return archived;
    case "all":
      return true;
  }
}

export default function CountdownScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const router = useRouter();
  const now = useCountdownTick(TICK_MS);

  const [filter, setFilter] = useState<CountdownFilter>("upcoming");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<CountdownEvent | null>(null);
  const [menuFor, setMenuFor] = useState<CountdownEvent | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  // One unfiltered fetch backs every tab, so the chip counts stay accurate and
  // switching tabs never triggers a refetch.
  const list = useCountdownEvents();
  const { refreshing, onRefresh } = useScreenRefresh([countdownKeys.all]);
  const create = useCreateCountdownEvent();
  const update = useUpdateCountdownEvent();
  const remove = useDeleteCountdownEvent();

  const all = useMemo(() => list.data ?? [], [list.data]);

  // Cards tick every second, but which bucket an event belongs to only changes
  // when it crosses its target — recompute the partition once a minute instead.
  const minute = Math.floor(now / 60_000);
  const partitionNow = minute * 60_000;

  const counts = useMemo(() => {
    const next: Partial<Record<CountdownFilter, number>> = {};
    for (const f of ALL_FILTERS) {
      next[f] = all.filter((e) => matchesFilter(e, f, partitionNow)).length;
    }
    return next;
  }, [all, partitionNow]);

  const events = useMemo(() => {
    const ascending = filter === "upcoming" || filter === "favorites";
    return all
      .filter((e) => matchesFilter(e, filter, partitionNow))
      .sort((a, b) => {
        const diff =
          new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
        return ascending ? diff : -diff;
      });
  }, [all, filter, partitionNow]);

  const withBusy = useCallback(
    async (id: string, action: () => Promise<unknown>) => {
      setBusyIds((s) => new Set(s).add(id));
      try {
        await action();
      } catch {
      } finally {
        setBusyIds((s) => {
          const next = new Set(s);
          next.delete(id);
          return next;
        });
      }
    },
    [],
  );

  const patch = useCallback(
    (event: CountdownEvent, data: UpdateCountdownInput) =>
      withBusy(event.id, () => update.mutateAsync({ id: event.id, data })),
    [update, withBusy],
  );

  const handleToggleFavorite = useCallback(
    (event: CountdownEvent) => patch(event, { isFavorited: !event.isFavorited }),
    [patch],
  );

  const handleSetStatus = useCallback(
    (event: CountdownEvent, status: "pending" | "completed") =>
      patch(event, { status }),
    [patch],
  );

  const handleSetArchived = useCallback(
    (event: CountdownEvent, archived: boolean) =>
      // `status` and `isArchived` are separate columns; move them together so
      // the Archived tab (which filters on status) stays consistent.
      patch(event, {
        isArchived: archived,
        status: archived ? "archived" : "pending",
      }),
    [patch],
  );

  const handleDelete = useCallback(
    (event: CountdownEvent) =>
      withBusy(event.id, () => remove.mutateAsync(event.id)),
    [remove, withBusy],
  );

  const handleCreate = useCallback(
    async (values: CountdownFormValues) => {
      try {
        await create.mutateAsync(toCountdownPayload(values));
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: CountdownFormValues) => {
      if (!editing) return;
      try {
        await update.mutateAsync({
          id: editing.id,
          data: toCountdownPayload(values),
        });
        setEditing(null);
      } catch {}
    },
    [editing, update],
  );

  const empty = !list.isLoading && events.length === 0;

  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: contentTop }}>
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
            Countdown
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {all.length === 0
              ? "Start anticipating something"
              : `${counts.upcoming ?? 0} upcoming · ${all.length} total`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New countdown"
          onPress={() => setCreateOpen(true)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Plus size={16} color={ACCENT} />
          <Text style={{ fontSize: 13, fontWeight: "700", color: ACCENT }}>
            New
          </Text>
        </Pressable>
      </View>

      <View style={{ paddingBottom: 10 }}>
        <FilterBar value={filter} onChange={setFilter} counts={counts} />
      </View>

      {list.isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="small" color={ACCENT} />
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={ACCENT}
            />
          }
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
            <Hourglass size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {filter === "upcoming"
              ? "Nothing on the horizon"
              : `No ${filter} events`}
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
            {filter === "upcoming"
              ? "Tap New to start counting down to something you are looking forward to."
              : "Try another tab to see the rest of your events."}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingTop: 6,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={ACCENT}
            />
          }
          {...scroll}
        >
          {events.map((event) => (
            <CountdownCard
              key={event.id}
              event={event}
              now={now}
              busy={busyIds.has(event.id)}
              onPress={() => router.navigate(`/countdown/${event.id}` as never)}
              onToggleFavorite={() => handleToggleFavorite(event)}
              onOpenMenu={() => setMenuFor(event)}
            />
          ))}
        </ScrollView>
      )}

      <CountdownSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <CountdownSheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        initial={editing}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
      <CountdownActionSheet
        event={menuFor}
        onClose={() => setMenuFor(null)}
        onEdit={setEditing}
        onToggleFavorite={handleToggleFavorite}
        onSetStatus={handleSetStatus}
        onSetArchived={handleSetArchived}
        onDelete={handleDelete}
      />
    </View>
  );
}
