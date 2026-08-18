import { Plus, Flame } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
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

import {
  CategoryFilterBar,
} from "@/modules/habits/components/CategoryFilterBar";
import {
  HabitRow,
} from "@/modules/habits/components/HabitRow";
import {
  HabitSheet,
} from "@/modules/habits/components/HabitSheet";

import {
  habitsKeys,
  useCompleteHabitToday,
  useCreateHabit,
  useDeleteHabit,
  useHabitCompletions,
  useHabits,
  useUncompleteHabit,
  useUpdateHabit,
} from "@/modules/habits/queries";
import type {
  Habit,
  HabitCategory,
  HabitFrequency,
} from "@/modules/habits/types";
import { todayISODate } from "@/modules/habits/utils";

type CategoryFilter = HabitCategory | "all";

export default function HabitsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const accent = "#22c55e";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  const list = useHabits();
  const { refreshing, onRefresh } = useScreenRefresh([habitsKeys.all]);
  const create = useCreateHabit();
  const update = useUpdateHabit();
  const remove = useDeleteHabit();
  const completeToday = useCompleteHabitToday();
  const uncompleteToday = useUncompleteHabit();

  const today = todayISODate();

  const visibleHabits = useMemo(() => {
    if (categoryFilter === "all") return list.data ?? [];
    return (list.data ?? []).filter((h) => h.category === categoryFilter);
  }, [list.data, categoryFilter]);

  const handleEdit = useCallback((habit: Habit) => {
    setEditingHabit(habit);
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

  const handleToggleComplete = useCallback(
    (habit: Habit, nextCompleted: boolean, completionId: string | null) => {
      setTogglingIds((s) => {
        const next = new Set(s);
        next.add(habit.id);
        return next;
      });
      const finish = () => {
        setTogglingIds((s) => {
          const next = new Set(s);
          next.delete(habit.id);
          return next;
        });
      };
      if (nextCompleted) {
        completeToday.mutate(
          { habitId: habit.id, completedDate: today },
          { onSettled: finish },
        );
      } else if (completionId) {
        uncompleteToday.mutate(
          { habitId: habit.id, completionId },
          { onSettled: finish },
        );
      } else {
        finish();
      }
    },
    [completeToday, uncompleteToday, today],
  );

  const handleCreate = useCallback(
    async (values: {
      title: string;
      description: string;
      category: HabitCategory | null;
      frequency: HabitFrequency;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          description: values.description.trim() || undefined,
          category: values.category ?? undefined,
          frequency: values.frequency,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: {
      title: string;
      description: string;
      category: HabitCategory | null;
      frequency: HabitFrequency;
    }) => {
      if (!editingHabit) return;
      try {
        await update.mutateAsync({
          id: editingHabit.id,
          data: {
            title: values.title.trim(),
            description: values.description.trim() || undefined,
            category: values.category ?? undefined,
            frequency: values.frequency,
          },
        });
        setEditingHabit(null);
      } catch {}
    },
    [editingHabit, update],
  );

  const showSkeleton = list.isLoading && visibleHabits.length === 0;
  const empty = !showSkeleton && visibleHabits.length === 0;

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
            Habits
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {visibleHabits.length === 0
              ? "Start your first habit"
              : `${visibleHabits.length} habit${visibleHabits.length !== 1 ? "s" : ""}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New habit"
          onPress={() => setCreateOpen(true)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: isDark
              ? "rgba(34,197,94,0.18)"
              : "#dcfce7",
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

      <CategoryFilterBar value={categoryFilter} onChange={setCategoryFilter} />

      {showSkeleton ? (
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
            <Flame size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {categoryFilter !== "all"
              ? "No habits in this category yet"
              : "No habits yet"}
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
            {categoryFilter !== "all"
              ? "Try another category, or add a new habit."
              : "Tap the New button to track your first habit."}
          </Text>
        </ScrollView>
      ) : (
        <FlatList
          data={visibleHabits}
          keyExtractor={(habit) => habit.id}
          renderItem={({ item }) => (
            <HabitRowContainer
              habit={item}
              today={today}
              onEdit={handleEdit}
              onToggleComplete={handleToggleComplete}
              onDeleted={handleDeleted}
              deletingIds={deletingIds}
              togglingIds={togglingIds}
              onDeleteStart={handleDeleteStart}
            />
          )}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={accent}
            />
          }
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          {...scroll}
        />
      )}

      <HabitSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <HabitSheet
        visible={editingHabit !== null}
        onClose={() => setEditingHabit(null)}
        initial={editingHabit}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}

function HabitRowContainer({
  habit,
  today,
  onEdit,
  onToggleComplete,
  onDeleted,
  deletingIds,
  togglingIds,
  onDeleteStart,
}: {
  habit: Habit;
  today: string;
  onEdit: (habit: Habit) => void;
  onToggleComplete: (
    habit: Habit,
    nextCompleted: boolean,
    completionId: string | null,
  ) => void;
  onDeleted: (id: string) => void;
  deletingIds: Set<string>;
  togglingIds: Set<string>;
  onDeleteStart: (id: string) => void;
}) {
  const completions = useHabitCompletions(habit.id);
  const todayCompletion = completions.data?.find((c) => c.completedDate === today) ?? null;
  return (
    <HabitRow
      habit={habit}
      completedToday={!!todayCompletion}
      todayCompletionId={todayCompletion?.id ?? null}
      onPress={() => onEdit(habit)}
      onToggleComplete={onToggleComplete}
      onDeleted={onDeleted}
      deleting={deletingIds.has(habit.id)}
      onDeleteStart={onDeleteStart}
      toggling={togglingIds.has(habit.id)}
    />
  );
}
