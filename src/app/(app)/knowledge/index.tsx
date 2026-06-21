import { Plus, BookOpen } from "lucide-react-native";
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

import {
  KnowledgeRow,
} from "@/modules/knowledge/components/KnowledgeRow";
import {
  KnowledgeSheet,
} from "@/modules/knowledge/components/KnowledgeSheet";
import { SearchBar } from "@/modules/notes/components/SearchBar";

import {
  useCreateKnowledgeEntry,
  useDeleteKnowledgeEntry,
  useKnowledgeEntries,
  useUpdateKnowledgeEntry,
} from "@/modules/knowledge/queries";
import type { Difficulty, KnowledgeEntry } from "@/modules/knowledge/types";

export default function KnowledgeScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const accent = "#3b82f6";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [editingEntry, setEditingEntry] = useState<KnowledgeEntry | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const trimmedSearch = search.trim();

  const list = useKnowledgeEntries({
    query: trimmedSearch || undefined,
    sortBy: "newest",
    limit: 100,
  });
  const create = useCreateKnowledgeEntry();
  const update = useUpdateKnowledgeEntry();
  const remove = useDeleteKnowledgeEntry();

  const entries = list.data ?? [];

  const handleEdit = useCallback((entry: KnowledgeEntry) => {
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
      subject: string;
      dateLearned: string;
      summary: string;
      detailedNotes: string;
      difficultyLevel: Difficulty;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          subject: values.subject.trim(),
          dateLearned: values.dateLearned,
          summary: values.summary.trim() || undefined,
          detailedNotes: values.detailedNotes.trim() || undefined,
          difficultyLevel: values.difficultyLevel,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: {
      title: string;
      subject: string;
      dateLearned: string;
      summary: string;
      detailedNotes: string;
      difficultyLevel: Difficulty;
    }) => {
      if (!editingEntry) return;
      try {
        await update.mutateAsync({
          id: editingEntry.id,
          data: {
            title: values.title.trim(),
            subject: values.subject.trim(),
            dateLearned: values.dateLearned,
            summary: values.summary.trim() || undefined,
            detailedNotes: values.detailedNotes.trim() || undefined,
            difficultyLevel: values.difficultyLevel,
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
            Knowledge Vault
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {entries.length === 0
              ? "Capture your first learning"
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
            backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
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

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search entries…"
        />
      </View>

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
            <BookOpen size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {trimmedSearch ? "No entries match your search" : "No entries yet"}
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
              ? "Try a different keyword or clear the search."
              : "Tap the New button to capture your first learning."}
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
          {entries.map((entry) => (
            <KnowledgeRow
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

      <KnowledgeSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <KnowledgeSheet
        visible={editingEntry !== null}
        onClose={() => setEditingEntry(null)}
        initial={editingEntry}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
