import { Plus, ListTodo, Zap } from "lucide-react-native";
import dayjs from "dayjs";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { useDebounce } from "@/core/hooks/use-debounce";
import { useScreenRefresh } from "@/core/hooks/use-screen-refresh";

import { PriorityPicker } from "@/modules/tasks/components/PriorityPicker";
import { SearchBar } from "@/modules/notes/components/SearchBar";
import { StatusFilterBar } from "@/modules/tasks/components/StatusFilterBar";
import { TaskRow } from "@/modules/tasks/components/TaskRow";
import { TaskSheet } from "@/modules/tasks/components/TaskSheet";

import {
  tasksKeys,
  useCreateTask,
  useDeleteTask,
  useTasks,
  useToggleTaskStatus,
  useUpdateTask,
} from "@/modules/tasks/queries";
import type { Task, TaskPriority, TaskVisibleStatus } from "@/modules/tasks/types";

/** One page covers the realistic ceiling for an active task list. */
const TASK_PAGE_SIZE = 500;

type StatusFilter = "all" | TaskVisibleStatus;

export default function TasksScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const params = useLocalSearchParams<{ focus?: string }>();
  const focusMode = params.focus === "today";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync route param into local state on mount/change
    if (focusMode) setStatusFilter("todo");
  }, [focusMode]);

  // Typing used to issue one request per keystroke, each with its own cache
  // entry; the search term only reaches the query once the user pauses.
  const trimmedSearch = useDebounce(search.trim(), 300);

  // A single unfiltered-by-status fetch serves both the visible rows and the
  // tab counts. Two overlapping requests used to run here, and switching a
  // status tab meant waiting on the network for data the app already had —
  // status is now applied client-side and switches instantly.
  const listParams = {
    search: trimmedSearch || undefined,
    priority: priorityFilter === "all" ? undefined : priorityFilter,
    sortBy: "dueDate",
    sortOrder: "asc",
    limit: TASK_PAGE_SIZE,
  } as const;
  const list = useTasks(listParams);

  const { refreshing, onRefresh } = useScreenRefresh([
    tasksKeys.list(listParams),
  ]);

  const create = useCreateTask();
  const update = useUpdateTask();
  const remove = useDeleteTask();
  const toggle = useToggleTaskStatus();

  const allTasks = useMemo(() => list.data ?? [], [list.data]);

  const tasks = useMemo(
    () =>
      statusFilter === "all"
        ? allTasks
        : allTasks.filter((t) => t.status === statusFilter),
    [allTasks, statusFilter],
  );

  const focusStats = useMemo(() => {
    const today = dayjs().startOf("day");
    let todayCount = 0;
    let overdueCount = 0;
    for (const t of tasks) {
      if (!t.dueDate) continue;
      const d = dayjs(t.dueDate);
      if (d.isBefore(today, "day")) overdueCount += 1;
      else if (d.isSame(today, "day")) todayCount += 1;
    }
    return { todayCount, overdueCount };
  }, [tasks]);

  const statusCounts = useMemo(() => {
    const counts: Record<"all" | TaskVisibleStatus, number> = {
      all: allTasks.length,
      todo: 0,
      in_progress: 0,
      done: 0,
    };
    for (const t of allTasks) {
      if (t.status === "todo" || t.status === "in_progress" || t.status === "done") {
        counts[t.status] += 1;
      }
    }
    return counts;
  }, [allTasks]);

  const handleEdit = useCallback((task: Task) => {
    setEditingTask(task);
  }, []);

  const handleToggleStatus = useCallback(
    (task: Task, next: TaskVisibleStatus) => {
      setTogglingIds((s) => {
        const next_set = new Set(s);
        next_set.add(task.id);
        return next_set;
      });
      toggle.mutate(
        { id: task.id, status: next },
        {
          onSettled: () => {
            setTogglingIds((s) => {
              const next_set = new Set(s);
              next_set.delete(task.id);
              return next_set;
            });
          },
        },
      );
    },
    [toggle],
  );

  const handleDeleteStart = useCallback((id: string) => {
    setDeletingIds((s) => {
      const next_set = new Set(s);
      if (next_set.has(id)) next_set.delete(id);
      else next_set.add(id);
      return next_set;
    });
  }, []);

  const handleDeleted = useCallback(
    (id: string) => {
      setDeletingIds((s) => {
        const next_set = new Set(s);
        next_set.delete(id);
        return next_set;
      });
      remove.mutate(id);
    },
    [remove],
  );

  const handleCreate = useCallback(
    async (values: {
      title: string;
      description: string;
      status: TaskVisibleStatus;
      priority: TaskPriority;
      dueDate: string | null;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          description: values.description.trim() || undefined,
          status: values.status,
          priority: values.priority,
          dueDate: values.dueDate ?? undefined,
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
      status: TaskVisibleStatus;
      priority: TaskPriority;
      dueDate: string | null;
    }) => {
      if (!editingTask) return;
      try {
        await update.mutateAsync({
          id: editingTask.id,
          data: {
            title: values.title.trim(),
            description: values.description.trim() || undefined,
            status: values.status,
            priority: values.priority,
            dueDate: values.dueDate ?? undefined,
          },
        });
        setEditingTask(null);
      } catch {}
    },
    [editingTask, update],
  );

  // `isLoading` is true only when there is nothing cached to show. With a
  // hydrated cache a revisit skips the spinner entirely and renders rows.
  const showSkeleton = list.isLoading && allTasks.length === 0;
  const empty = !showSkeleton && tasks.length === 0;
  const trimmedSearch2 = trimmedSearch;

  const renderTask = useCallback(
    ({ item }: { item: Task }) => (
      <TaskRow
        task={item}
        onPress={() => handleEdit(item)}
        onToggleStatus={handleToggleStatus}
        onDeleted={handleDeleted}
        deleting={deletingIds.has(item.id)}
        onDeleteStart={handleDeleteStart}
        toggling={togglingIds.has(item.id)}
      />
    ),
    [
      handleEdit,
      handleToggleStatus,
      handleDeleted,
      handleDeleteStart,
      deletingIds,
      togglingIds,
    ],
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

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
            Tasks
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {tasks.length === 0
              ? "Capture your first task"
              : `${tasks.length} task${tasks.length !== 1 ? "s" : ""}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New task"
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
          <Plus size={16} color={isDark ? "#60a5fa" : "#2563eb"} />
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: isDark ? "#60a5fa" : "#2563eb",
            }}
          >
            New
          </Text>
        </Pressable>
      </View>

      {focusMode ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginHorizontal: 16,
            marginBottom: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: isDark
              ? "rgba(59,130,246,0.15)"
              : "#dbeafe",
            borderWidth: 1,
            borderColor: isDark
              ? "rgba(96,165,250,0.30)"
              : "rgba(59,130,246,0.25)",
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: isDark
                ? "rgba(96,165,250,0.20)"
                : "#bfdbfe",
            }}
          >
            <Zap size={16} color={isDark ? "#60a5fa" : "#2563eb"} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: isDark ? "#bfdbfe" : "#1e3a8a",
              }}
            >
              Today&apos;s focus
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: isDark ? "#dbeafe" : "#1e40af",
                marginTop: 1,
              }}
            >
              {focusStats.todayCount} due today
              {focusStats.overdueCount > 0
                ? ` · ${focusStats.overdueCount} overdue`
                : ""}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search tasks…"
        />
      </View>

      <StatusFilterBar
        value={statusFilter}
        onChange={setStatusFilter}
        counts={statusCounts}
      />

      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 }}>
        <Text
          style={{
            fontSize: 10,
            color: muted,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1,
            marginBottom: 6,
          }}
        >
          Priority
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: priorityFilter === "all" }}
            onPress={() => setPriorityFilter("all")}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor:
                priorityFilter === "all"
                  ? isDark
                    ? "rgba(59,130,246,0.18)"
                    : "#dbeafe"
                  : isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(0,0,0,0.05)",
              borderWidth: 1,
              borderColor:
                priorityFilter === "all"
                  ? isDark
                    ? "#60a5fa"
                    : "#3b82f6"
                  : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: priorityFilter === "all" ? "700" : "500",
                color:
                  priorityFilter === "all"
                    ? isDark
                      ? "#60a5fa"
                      : "#2563eb"
                    : isDark
                      ? "#ffffff"
                      : "#111827",
              }}
            >
              All
            </Text>
          </Pressable>
          <PriorityPicker
            value={priorityFilter === "all" ? "p3" : priorityFilter}
            onChange={(p) => setPriorityFilter(p)}
          />
        </ScrollView>
      </View>

      {showSkeleton ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="small" color="#3b82f6" />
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
            <ListTodo size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {trimmedSearch2
              ? "No tasks match your search"
              : statusFilter !== "all" || priorityFilter !== "all"
                ? "No tasks match these filters"
                : "No tasks yet"}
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
            {trimmedSearch2
              ? "Try a different keyword or clear the filters."
              : statusFilter !== "all" || priorityFilter !== "all"
                ? "Try removing a filter, or add a new task."
                : "Tap the New button to capture your first task."}
          </Text>
        </ScrollView>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={keyExtractor}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3b82f6"
            />
          }
          // Rows vary in height (description, due date, tags), so no
          // getItemLayout — these bounds were picked to fill a phone screen on
          // first paint while keeping the retained window small.
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
          {...scroll}
        />
      )}

      <TaskSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <TaskSheet
        visible={editingTask !== null}
        onClose={() => setEditingTask(null)}
        initial={editingTask}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
