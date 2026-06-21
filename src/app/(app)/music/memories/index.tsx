import { Plus, Music2 } from "lucide-react-native";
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

import { SearchBar } from "@/modules/notes/components/SearchBar";
import { MemoryRow } from "@/modules/music/components/MemoryRow";
import { MemorySheet } from "@/modules/music/components/MemorySheet";

import {
  useCreateMusicMemory,
  useDeleteMusicMemory,
  useMusicMemories,
  useUpdateMusicMemory,
} from "@/modules/music/queries";
import type { MusicMemory } from "@/modules/music/types";

const ACCENT = "#a855f7";

export default function MusicMemoriesScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [editingMemory, setEditingMemory] = useState<MusicMemory | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const trimmedSearch = search.trim();

  const list = useMusicMemories({
    query: trimmedSearch || undefined,
    sortBy: "newest",
    limit: 100,
  });
  const create = useCreateMusicMemory();
  const update = useUpdateMusicMemory();
  const remove = useDeleteMusicMemory();

  const memories = list.data ?? [];

  const handleEdit = useCallback((memory: MusicMemory) => {
    setEditingMemory(memory);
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
      contextText: string;
      mood: string;
      memoryDate: string | null;
    }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim() || undefined,
          contextText: values.contextText.trim(),
          mood: values.mood.trim() || undefined,
          memoryDate: values.memoryDate ?? undefined,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: {
      title: string;
      contextText: string;
      mood: string;
      memoryDate: string | null;
    }) => {
      if (!editingMemory) return;
      try {
        await update.mutateAsync({
          id: editingMemory.id,
          data: {
            title: values.title.trim() || undefined,
            contextText: values.contextText.trim(),
            mood: values.mood.trim() || undefined,
            memoryDate: values.memoryDate ?? undefined,
          },
        });
        setEditingMemory(null);
      } catch {}
    },
    [editingMemory, update],
  );

  const empty = !list.isLoading && memories.length === 0;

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
            Music Memories
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {memories.length === 0
              ? "Capture your first music memory"
              : `${memories.length} memor${memories.length !== 1 ? "ies" : "y"}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New memory"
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
          <Plus size={16} color={ACCENT} />
          <Text style={{ fontSize: 13, fontWeight: "700", color: ACCENT }}>
            New
          </Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search memories…"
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
            <Music2 size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {trimmedSearch ? "No memories match your search" : "No memories yet"}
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
              : "Tap the New button to capture what a song meant to you."}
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
              tintColor={ACCENT}
            />
          }
          {...scroll}
        >
          {memories.map((memory) => (
            <MemoryRow
              key={memory.id}
              memory={memory}
              onPress={() => handleEdit(memory)}
              onDeleted={handleDeleted}
              deleting={deletingIds.has(memory.id)}
              onDeleteStart={handleDeleteStart}
            />
          ))}
        </ScrollView>
      )}

      <MemorySheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <MemorySheet
        visible={editingMemory !== null}
        onClose={() => setEditingMemory(null)}
        initial={editingMemory}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
