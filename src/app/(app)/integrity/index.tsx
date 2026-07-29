import {
  ChartNoAxesColumn,
  Clock,
  LayoutDashboard,
  Plus,
  Scale,
  Search,
  X,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { ChipSelect } from "@/core/ui/ChipSelect";
import { TabStrip, type TabDef } from "@/core/ui/TabStrip";
import { useTheme } from "@/core/ui/theme";

import { AnalyticsTab } from "@/modules/integrity/components/AnalyticsTab";
import { CommitmentCard } from "@/modules/integrity/components/CommitmentCard";
import { CommitmentSheet } from "@/modules/integrity/components/CommitmentSheet";
import { DashboardTab } from "@/modules/integrity/components/DashboardTab";
import { EventTimeline } from "@/modules/integrity/components/EventTimeline";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
} from "@/modules/integrity/constants";
import {
  useCommitmentEvents,
  useCommitments,
  useCreateCommitment,
  useDeleteCommitment,
  useIntegrityAnalytics,
  useIntegrityDashboard,
  useUpdateCommitment,
} from "@/modules/integrity/queries";
import {
  COMMITMENT_CATEGORIES,
  COMMITMENT_STATUSES,
  type Commitment,
  type CommitmentCategory,
  type CommitmentFormValues,
  type CommitmentStatus,
  type IntegrityTab,
} from "@/modules/integrity/types";

const TABS: TabDef<IntegrityTab>[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "review", label: "Review", icon: Scale },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "analytics", label: "Analytics", icon: ChartNoAxesColumn },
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

export default function IntegrityScreen() {
  const t = useTheme();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [tab, setTab] = useState<IntegrityTab>("dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CommitmentStatus | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CommitmentCategory | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Commitment | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());

  const dashboardQuery = useIntegrityDashboard();
  const listQuery = useCommitments({
    status: statusFilter ?? undefined,
    category: categoryFilter ?? undefined,
  });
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
        // The sheet stays open so the entered details are not lost.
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
        // Same here — keep the sheet open on failure.
      }
    },
    [editing, update],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = listQuery.data ?? [];
    if (!query) return list;
    return list.filter((c) => c.title.toLowerCase().includes(query));
  }, [listQuery.data, search]);

  const refreshing =
    tab === "dashboard"
      ? dashboardQuery.isFetching
      : tab === "review"
        ? listQuery.isFetching
        : tab === "timeline"
          ? eventsQuery.isFetching
          : analyticsQuery.isFetching;

  const onRefresh = useCallback(() => {
    if (tab === "dashboard") dashboardQuery.refetch();
    else if (tab === "review") listQuery.refetch();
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
    (tab === "review" && listQuery.isLoading) ||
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
        <View>
          <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
            Integrity OS
          </Text>
          <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
            Become a person of your word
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
          <DashboardTab
            dashboard={dashboardQuery.data}
            onSetStatus={handleSetStatus}
            busyIds={busyIds}
            contentBottom={contentBottom}
            refreshControl={refreshControl}
            scrollProps={scroll}
          />
        ) : (
          <Failed text="Could not load your dashboard." />
        )
      ) : tab === "review" ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: t.fieldBg,
                borderRadius: 10,
                paddingHorizontal: 12,
                height: 40,
              }}
            >
              <Search size={15} color={t.muted} />
              <TextInput
                accessibilityLabel="Search commitments"
                value={search}
                onChangeText={setSearch}
                placeholder="Search commitments…"
                placeholderTextColor={t.muted}
                style={{ flex: 1, fontSize: 14, color: t.fg, padding: 0 }}
              />
              {search.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => setSearch("")}
                  hitSlop={8}
                >
                  <X size={14} color={t.muted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
            >
              <ChipSelect
                accessibilityLabelPrefix="Status"
                options={COMMITMENT_STATUSES.map((s) => ({
                  value: s,
                  label: STATUS_LABELS[s],
                }))}
                value={statusFilter}
                onChange={setStatusFilter}
                clearable
              />
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
            >
              <ChipSelect
                accessibilityLabelPrefix="Category"
                options={COMMITMENT_CATEGORIES.map((c) => ({
                  value: c,
                  label: CATEGORY_LABELS[c],
                }))}
                value={categoryFilter}
                onChange={setCategoryFilter}
                clearable
              />
            </ScrollView>
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: 16,
              paddingTop: 4,
              paddingBottom: contentBottom + 24,
              gap: 10,
            }}
            refreshControl={refreshControl}
            {...scroll}
          >
            {filtered.length === 0 ? (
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
                {search || statusFilter || categoryFilter
                  ? "No commitments match your filters."
                  : "Make your first commitment to start tracking your integrity."}
              </Text>
            ) : (
              filtered.map((commitment) => (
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
        </View>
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
                paddingHorizontal: 24,
                lineHeight: 19,
              }}
            >
              No activity yet. Every action on your commitments is logged here.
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
