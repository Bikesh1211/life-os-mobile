import {
  ChartNoAxesColumn,
  Clock,
  LayoutDashboard,
  Plus,
  Scale,
  Trophy,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { TabStrip, type TabDef } from "@/core/ui/TabStrip";
import { useTheme } from "@/core/ui/theme";

import { AnalyticsTab } from "@/modules/integrity/components/AnalyticsTab";
import { CommitmentCard } from "@/modules/integrity/components/CommitmentCard";
import { CommitmentSheet } from "@/modules/integrity/components/CommitmentSheet";
import { DisciplineDashboardTab } from "@/modules/integrity/components/DisciplineDashboardTab";
import { EventTimeline } from "@/modules/integrity/components/EventTimeline";
import { LevelsTab } from "@/modules/integrity/components/LevelsTab";
import {
  useCommitmentEvents,
  useCommitments,
  useCreateCommitment,
  useDeleteCommitment,
  useDisciplineDashboard,
  useIntegrityAnalytics,
  useUpdateCommitment,
} from "@/modules/integrity/queries";
import type {
  Commitment,
  CommitmentFormValues,
  CommitmentStatus,
  DisciplineTab,
} from "@/modules/integrity/types";

const TABS: TabDef<DisciplineTab>[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "commitments", label: "Commitments", icon: Scale },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { id: "levels", label: "Levels", icon: Trophy },
];

function toPayload(values: CommitmentFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || undefined,
    category: values.category ?? undefined,
    priority: values.priority,
    difficulty: values.difficulty,
    dueDate: values.dueDate,
    location: values.location.trim() || undefined,
    repeatRule: values.repeatRule,
    evidenceRequired: values.evidenceRequired,
  };
}

export default function DisciplineScreen() {
  const t = useTheme();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [tab, setTab] = useState<DisciplineTab>("dashboard");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Commitment | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());

  const dashboardQuery = useDisciplineDashboard();
  const listQuery = useCommitments({});
  const eventsQuery = useCommitmentEvents();
  const analyticsQuery = useIntegrityAnalytics();

  const create = useCreateCommitment();
  const update = useUpdateCommitment();
  const remove = useDeleteCommitment();

  const withBusy = useCallback(
    async (id: string, action: () => Promise<unknown>) => {
      setBusyIds((prev) => new Set(prev).add(id));
      try {
        await action();
      } catch {
        // Queries refetch on success; a failure leaves the list untouched.
      } finally {
        setBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [],
  );

  const handleSetStatus = useCallback(
    (commitment: Commitment, status: CommitmentStatus) =>
      withBusy(commitment.id, () =>
        update.mutateAsync({ id: commitment.id, data: { status } }),
      ),
    [update, withBusy],
  );

  const handleDelete = useCallback(
    (commitment: Commitment) =>
      withBusy(commitment.id, () => remove.mutateAsync(commitment.id)),
    [remove, withBusy],
  );

  const handleCreate = useCallback(
    async (values: CommitmentFormValues) => {
      try {
        await create.mutateAsync(toPayload(values));
        setCreateOpen(false);
      } catch {
        // Keep the sheet open so entered details survive.
      }
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: CommitmentFormValues) => {
      if (!editing) return;
      try {
        await update.mutateAsync({ id: editing.id, data: toPayload(values) });
        setEditing(null);
      } catch {
        // Same here.
      }
    },
    [editing, update],
  );

  const refreshing =
    tab === "dashboard"
      ? dashboardQuery.isFetching
      : tab === "commitments"
        ? listQuery.isFetching
        : tab === "timeline"
          ? eventsQuery.isFetching
          : analyticsQuery.isFetching;

  const onRefresh = useCallback(() => {
    if (tab === "dashboard" || tab === "levels") dashboardQuery.refetch();
    else if (tab === "commitments") listQuery.refetch();
    else if (tab === "timeline") eventsQuery.refetch();
    else analyticsQuery.refetch();
  }, [tab, dashboardQuery, listQuery, eventsQuery, analyticsQuery]);

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={t.accent}
    />
  );

  const loading =
    (tab === "dashboard" && dashboardQuery.isLoading) ||
    (tab === "levels" && dashboardQuery.isLoading) ||
    (tab === "commitments" && listQuery.isLoading) ||
    (tab === "timeline" && eventsQuery.isLoading) ||
    (tab === "analytics" && analyticsQuery.isLoading);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: contentTop }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 6,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
            Discipline
          </Text>
          <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
            {dashboardQuery.data
              ? `${dashboardQuery.data.levelTitle} · build consistency through accountability`
              : "Build consistency through accountability"}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New commitment"
          onPress={() => setCreateOpen(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: t.accentSoft,
          }}
        >
          <Plus size={16} color={t.accent} />
          <Text style={{ fontSize: 13, fontWeight: "700", color: t.accent }}>
            New
          </Text>
        </Pressable>
      </View>

      <TabStrip tabs={TABS} value={tab} onChange={setTab} />

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="small" color={t.accent} />
        </View>
      ) : tab === "dashboard" ? (
        dashboardQuery.data ? (
          <DisciplineDashboardTab
            dashboard={dashboardQuery.data}
            onSetStatus={handleSetStatus}
            busyIds={busyIds}
            contentBottom={contentBottom}
            refreshControl={refreshControl}
            scrollProps={scroll}
          />
        ) : (
          <Failed text="Could not load your discipline dashboard." />
        )
      ) : tab === "levels" ? (
        <LevelsTab
          score={dashboardQuery.data?.disciplineScore ?? 0}
          contentBottom={contentBottom}
        />
      ) : tab === "commitments" ? (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingTop: 6,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={refreshControl}
          {...scroll}
        >
          {(listQuery.data ?? []).length === 0 ? (
            <Text
              style={{
                fontSize: 13,
                color: t.muted,
                textAlign: "center",
                paddingVertical: 48,
                paddingHorizontal: 24,
                lineHeight: 19,
              }}
            >
              No commitments yet. Make one to start building the streak.
            </Text>
          ) : (
            (listQuery.data ?? []).map((commitment) => (
              <CommitmentCard
                key={commitment.id}
                commitment={commitment}
                onSetStatus={handleSetStatus}
                onEdit={setEditing}
                onDelete={handleDelete}
                busy={busyIds.has(commitment.id)}
              />
            ))
          )}
        </ScrollView>
      ) : tab === "timeline" ? (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingTop: 6,
            paddingBottom: contentBottom + 24,
          }}
          refreshControl={refreshControl}
          {...scroll}
        >
          {(eventsQuery.data ?? []).length === 0 ? (
            <Text
              style={{
                fontSize: 13,
                color: t.muted,
                textAlign: "center",
                paddingVertical: 48,
              }}
            >
              No activity yet.
            </Text>
          ) : (
            <View
              style={{
                backgroundColor: t.cardBg,
                borderWidth: 1,
                borderColor: t.border,
                borderRadius: 12,
                padding: 16,
              }}
            >
              <EventTimeline events={eventsQuery.data ?? []} />
            </View>
          )}
        </ScrollView>
      ) : analyticsQuery.data ? (
        <AnalyticsTab
          analytics={analyticsQuery.data}
          contentBottom={contentBottom}
          refreshControl={refreshControl}
          scrollProps={scroll}
        />
      ) : (
        <Failed text="Could not load your analytics." />
      )}

      <CommitmentSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <CommitmentSheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        initial={editing}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}

function Failed({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: 13, color: t.muted }}>{text}</Text>
    </View>
  );
}
