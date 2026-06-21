import { Plus } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { GoalCard } from "@/modules/goals/components/GoalCard";
import {
  GoalSheet,
  GoalFormValues,
} from "@/modules/goals/components/GoalSheet";
import { StatusFilterBar } from "@/modules/goals/components/StatusFilterBar";
import {
  useCreateGoal,
  useCreateMilestone,
  useDeleteGoal,
  useDeleteMilestone,
  useGoalMilestones,
  useGoals,
  useUpdateGoal,
  useUpdateMilestone,
} from "@/modules/goals/queries";
import type { Goal, GoalStatus, Milestone } from "@/modules/goals/types";

type StatusFilter = "all" | GoalStatus;

export default function GoalsIndex() {
  const insets = useSafeAreaInsets();
  const { contentTop, contentBottom } = useChromeInsets();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#f3f4f6";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  const params = filter === "all" ? {} : { status: filter };
  const list = useGoals(params);
  const create = useCreateGoal();
  const update = useUpdateGoal();
  const remove = useDeleteGoal();
  const goals = list.data ?? [];

  const scrollHandlers = useScrollPublish();

  const handleSubmit = useCallback(
    async (values: GoalFormValues) => {
      const payload = {
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        type: values.type,
        status: values.status,
        progress: values.progress,
        category: values.category ?? undefined,
        deadline: values.deadline ?? undefined,
      };

      try {
        if (editing) {
          await update.mutateAsync({ id: editing.id, data: payload });
        } else {
          await create.mutateAsync(payload);
        }
        setCreateOpen(false);
        setEditing(null);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not save goal";
        alert(message);
      }
    },
    [editing, create, update],
  );

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandlers.onScroll}
        scrollEventThrottle={scrollHandlers.scrollEventThrottle}
        refreshControl={
          <RefreshControl
            refreshing={list.isRefetching && !list.isLoading}
            onRefresh={() => list.refetch()}
            tintColor={muted}
          />
        }
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 12,
            paddingTop: 8,
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontWeight: "800",
              color: fg,
              letterSpacing: -0.5,
            }}
          >
            Goals
          </Text>
          <View style={{ marginLeft: "auto" }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="New goal"
              onPress={() => {
                setEditing(null);
                setCreateOpen(true);
              }}
              hitSlop={8}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: "#3b82f6",
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Plus size={16} color="#ffffff" />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: "#ffffff",
                  includeFontPadding: false,
                }}
              >
                New
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={{ paddingVertical: 4 }}>
          <StatusFilterBar value={filter} onChange={setFilter} />
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          {list.isLoading ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
              <Text style={{ fontSize: 13, color: muted }}>Loading goals…</Text>
            </View>
          ) : list.isError ? (
            <View
              style={{
                padding: 24,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text
                style={{ fontSize: 14, color: "#ef4444", fontWeight: "700" }}
              >
                Couldn&apos;t load goals
              </Text>
              <Text
                style={{ fontSize: 12, color: muted, textAlign: "center" }}
              >
                {(list.error as Error | null)?.message ?? "Unknown error"}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry"
                onPress={() => list.refetch()}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: "rgba(59,130,246,0.10)",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: "#3b82f6",
                    fontWeight: "700",
                  }}
                >
                  Retry
                </Text>
              </Pressable>
            </View>
          ) : goals.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {filter === "all" ? "No goals yet" : `No ${filter} goals`}
              </Text>
              <Text
                style={{ fontSize: 12, color: muted, textAlign: "center" }}
              >
                Tap &ldquo;New&rdquo; to set a goal you&apos;d like to work toward.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {goals.map((g) => (
                <GoalRow
                  key={g.id}
                  goal={g}
                  onEdit={() => setEditing(g)}
                  onDeleted={(id) => {
                    setDeletingId(id);
                    remove.mutate(id, {
                      onSettled: () => setDeletingId(null),
                    });
                  }}
                  deleting={deletingId === g.id}
                  onDeleteStart={setDeletingId}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <GoalSheet
        visible={createOpen || editing !== null}
        onClose={() => {
          setCreateOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSubmit={handleSubmit}
        submitting={create.isPending || update.isPending}
      />

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        }}
      />
    </View>
  );
}

type GoalRowProps = {
  goal: Goal;
  onEdit: () => void;
  onDeleted: (id: string) => void;
  deleting: boolean;
  onDeleteStart: (id: string | null) => void;
};

function GoalRow({
  goal,
  onEdit,
  onDeleted,
  deleting,
  onDeleteStart,
}: GoalRowProps) {
  const milestones = useGoalMilestones(goal.id);
  const updateMilestone = useUpdateMilestone();
  const deleteMilestone = useDeleteMilestone();
  const createMilestone = useCreateMilestone();

  const togglingMilestoneId = updateMilestone.isPending
    ? updateMilestone.variables?.milestoneId ?? null
    : null;

  return (
    <GoalCard
      goal={goal}
      milestones={milestones.data ?? []}
      onEdit={onEdit}
      onDeleted={onDeleted}
      deleting={deleting}
      onDeleteStart={onDeleteStart}
      togglingMilestoneId={togglingMilestoneId}
      onToggleMilestone={(m: Milestone, next: boolean) => {
        updateMilestone.mutate({
          goalId: goal.id,
          milestoneId: m.id,
          data: { completed: next },
        });
      }}
      onDeleteMilestone={(m: Milestone) =>
        deleteMilestone.mutate({ goalId: goal.id, milestoneId: m.id })
      }
      onAddMilestone={(goalId, title) => {
        createMilestone.mutate({ goalId, data: { title } });
      }}
      addingMilestone={createMilestone.isPending}
    />
  );
}
