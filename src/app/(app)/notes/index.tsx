import { Plus, Pin, StickyNote } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { useDebounce } from "@/core/hooks/use-debounce";
import { useScreenRefresh } from "@/core/hooks/use-screen-refresh";

import { CategoryFilterBar } from "@/modules/notes/components/CategoryFilterBar";
import { NoteCard } from "@/modules/notes/components/NoteCard";
import { NoteSheet } from "@/modules/notes/components/NoteSheet";
import { SearchBar } from "@/modules/notes/components/SearchBar";

import {
  notesKeys,
  useCreateNote,
  useDeleteNote,
  useDuplicateNote,
  useNotes,
  useToggleArchive,
  useTogglePin,
  useUpdateNote,
} from "@/modules/notes/queries";
import type { Note, NoteCategory } from "@/modules/notes/types";

export default function NotesScreen() {
  const scheme = useColorScheme();
  const router = useRouter();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<NoteCategory | "all">("all");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Debounced so typing does not fire one request (and one cache entry) per key.
  const trimmedSearch = useDebounce(search.trim(), 300);

  const listParams = {
    search: trimmedSearch || undefined,
    category: category === "all" ? undefined : category,
    sortBy: "updatedAt",
    sortOrder: "desc",
    limit: 100,
  } as const;
  const list = useNotes(listParams);
  const { refreshing, onRefresh } = useScreenRefresh([notesKeys.list(listParams)]);
  const create = useCreateNote();
  const update = useUpdateNote();
  const remove = useDeleteNote();
  const togglePin = useTogglePin();
  const toggleArchive = useToggleArchive();
  const duplicate = useDuplicateNote();

  const notes = list.data ?? [];
  const pinned = notes.filter((n) => n.isPinned);
  const unpinned = notes.filter((n) => !n.isPinned);

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert("Delete this note?", "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => remove.mutate(id),
        },
      ]);
    },
    [remove],
  );

  const handleCreate = useCallback(
    async (values: { title: string; content: string; category: NoteCategory }) => {
      try {
        await create.mutateAsync({
          title: values.title.trim(),
          content: values.content.trim() || undefined,
          category: values.category,
        });
        setCreateOpen(false);
      } catch {}
    },
    [create],
  );

  const handleUpdate = useCallback(
    async (values: { title: string; content: string; category: NoteCategory }) => {
      if (!editingNote) return;
      try {
        await update.mutateAsync({
          id: editingNote.id,
          data: {
            title: values.title.trim(),
            content: values.content.trim() || undefined,
            category: values.category,
          },
        });
        setEditingNote(null);
      } catch {}
    },
    [editingNote, update],
  );

  const showSkeleton = list.isLoading && notes.length === 0;
  const empty = !showSkeleton && notes.length === 0;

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
            Notes
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {notes.length === 0
              ? "Start your first note"
              : `${notes.length} note${notes.length !== 1 ? "s" : ""}`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New note"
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

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <SearchBar value={search} onChange={setSearch} />
      </View>

      <CategoryFilterBar value={category} onChange={setCategory} />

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
            <StickyNote size={36} color={muted} style={{ opacity: 0.7 }} />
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
              ? "No notes match your search"
              : category !== "all"
                ? "No notes in this category yet"
                : "No notes yet"}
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
              : "Tap the New button to capture your first thought."}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: contentBottom + 24,
            gap: 12,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3b82f6"
            />
          }
          {...scroll}
        >
          {pinned.length > 0 && (
            <View style={{ gap: 8 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Pin size={14} color={muted} fill={muted} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  Pinned
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {pinned.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() => router.navigate(`/notes/${note.id}` as never)}
                    onTogglePin={(id) => togglePin.mutate(id)}
                    onArchive={(id) => toggleArchive.mutate(id)}
                    onDuplicate={(id) => duplicate.mutate(id)}
                    onDelete={handleDelete}
                  />
                ))}
              </View>
            </View>
          )}

          {unpinned.length > 0 && (
            <View style={{ gap: 8 }}>
              {pinned.length > 0 && (
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  All Notes
                </Text>
              )}
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {unpinned.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() => router.navigate(`/notes/${note.id}` as never)}
                    onTogglePin={(id) => togglePin.mutate(id)}
                    onArchive={(id) => toggleArchive.mutate(id)}
                    onDuplicate={(id) => duplicate.mutate(id)}
                    onDelete={handleDelete}
                  />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      )}

      <NoteSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initial={null}
        submitting={create.isPending}
        onSubmit={handleCreate}
      />
      <NoteSheet
        visible={editingNote !== null}
        onClose={() => setEditingNote(null)}
        initial={editingNote}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
