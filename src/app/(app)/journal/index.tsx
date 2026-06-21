import { Plus, NotebookPen } from "lucide-react-native";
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

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";

import { JournalRow } from "@/modules/journal/components/JournalRow";
import { JournalSheet } from "@/modules/journal/components/JournalSheet";
import { MoodFilterBar } from "@/modules/journal/components/MoodFilterBar";
import { SearchBar } from "@/modules/notes/components/SearchBar";

import {
  useCreateJournalEntry,
  useDeleteJournalEntry,
  useJournalEntries,
  useUpdateJournalEntry,
} from "@/modules/journal/queries";
import type { JournalEntry, Mood } from "@/modules/journal/types";

type MoodFilter = "all" | Mood;

export default function JournalScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState<MoodFilter>("all");
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const trimmedSearch = search.trim();

  const list = useJournalEntries({
    search: trimmedSearch || undefined,
    mood: moodFilter === "all" ? undefined : moodFilter,
    sortBy: "createdAt",
    sortOrder: "desc",
    limit: 100,
  });
  const create = useCreateJournalEntry();
  const update = useUpdateJournalEntry();
  const remove = useDeleteJournalEntry();

  const entries = list.data ?? [];

  const handleEdit = useCallback((entry: JournalEntry) => {
    setEditingEntry(entry);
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
      content: string;
      mood: Mood | null;
      reflectionScore: number | null;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          content: values.content.trim() || undefined,
          mood: values.mood ?? undefined,
          reflectionScore: values.reflectionScore ?? undefined,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: {
      title: string;
      content: string;
      mood: Mood | null;
      reflectionScore: number | null;
    }) => {
      if (!editingEntry) return;
      try {
        await update.mutateAsync({
          id: editingEntry.id,
          data: {
            title: values.title.trim(),
            content: values.content.trim() || undefined,
            mood: values.mood ?? undefined,
            reflectionScore: values.reflectionScore ?? undefined,
          },
        });
        setEditingEntry(null);
      } catch {}
    },
    [editingEntry, update],
  );

  const empty = !list.isLoading && entries.length === 0;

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
            Journal
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {entries.length === 0
              ? "Write your first reflection"
              : `${entries.length} entr${entries.length !== 1 ? "ies" : "y"}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New entry"
          onPress={() => setCreateOpen(true)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: isDark ? "rgba(168,85,247,0.18)" : "rgba(168,85,247,0.15)",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Plus size={16} color="#a855f7" />
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#a855f7" }}>
            New
          </Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search entries…"
        />
      </View>

      <MoodFilterBar value={moodFilter} onChange={setMoodFilter} />

      {list.isLoading ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="small" color="#a855f7" />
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
            <NotebookPen size={36} color={muted} style={{ opacity: 0.7 }} />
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
              ? "No entries match your search"
              : moodFilter !== "all"
                ? "No entries with this mood yet"
                : "No entries yet"}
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
              : moodFilter !== "all"
                ? "Try another mood, or add a new entry."
                : "Tap the New button to write your first reflection."}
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
              tintColor="#a855f7"
            />
          }
          {...scroll}
        >
          {entries.map((entry) => (
            <JournalRow
              key={entry.id}
              entry={entry}
              onPress={() => handleEdit(entry)}
              onDeleted={handleDeleted}
              deleting={deletingIds.has(entry.id)}
              onDeleteStart={handleDeleteStart}
            />
          ))}
        </ScrollView>
      )}

      <JournalSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <JournalSheet
        visible={editingEntry !== null}
        onClose={() => setEditingEntry(null)}
        initial={editingEntry}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
