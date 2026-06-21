import { useRouter } from "expo-router";
import { Plus, Search, Trash2 } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import { MemorySheet, MemoryFormValues } from "@/modules/movies/components/MemorySheet";
import {
  useCreateMemory,
  useDeleteMemory,
  useMoviesMemories,
  useUpdateMemory,
} from "@/modules/movies/queries";
import type { MovieMemory } from "@/modules/movies/types";
import { formatRelativeTime } from "@/modules/movies/utils";
import { MEMORY_MOOD_COLORS, MEMORY_MOOD_NAMES } from "@/modules/movies/constants";

export default function MoviesMemories() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<MovieMemory | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const query = useMoviesMemories();
  const create = useCreateMemory();
  const update = useUpdateMemory();
  const remove = useDeleteMemory();

  const memories = useMemo(() => {
    const items = query.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (m) =>
        m.title?.toLowerCase().includes(q) ||
        m.contextText.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleSubmit = useCallback(
    async (
      values: MemoryFormValues & { mediaId?: string },
    ) => {
      try {
        if (editing) {
          await update.mutateAsync({
            id: editing.id,
            data: {
              title: values.title.trim() || undefined,
              contextText: values.contextText.trim(),
              mood: values.mood ?? null,
              watchDate: values.watchDate ?? undefined,
              watchedWith: values.watchedWith.trim() || undefined,
              location: values.location.trim() || undefined,
              tags: values.tags,
              mediaId: values.mediaId ?? null,
            },
          });
        } else {
          await create.mutateAsync({
            title: values.title.trim() || undefined,
            contextText: values.contextText.trim(),
            mood: values.mood ?? undefined,
            watchDate: values.watchDate ?? undefined,
            watchedWith: values.watchedWith.trim() || undefined,
            location: values.location.trim() || undefined,
            tags: values.tags,
            mediaId: values.mediaId ?? undefined,
          });
        }
        setCreateOpen(false);
        setEditing(null);
      } catch {}
    },
    [editing, create, update],
  );

  const handleDelete = (m: MovieMemory) => {
    Alert.alert("Delete memory", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setDeletingIds((s) => new Set(s).add(m.id));
          remove.mutate(m.id, {
            onSettled: () =>
              setDeletingIds((s) => {
                const next = new Set(s);
                next.delete(m.id);
                return next;
              }),
          });
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop - 8,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isLoading}
            onRefresh={() => query.refetch()}
            tintColor={muted}
          />
        }
        {...scroll}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: fg, letterSpacing: -0.3 }}>
              Memories
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {memories.length} memory{memories.length !== 1 ? "ies" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New memory"
            onPress={() => {
              setEditing(null);
              setCreateOpen(true);
            }}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: accent,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Plus size={16} color="#ffffff" />
            <Text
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

        <MoviesTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 12,
              backgroundColor: fieldBg,
              borderWidth: 1,
              borderColor: fieldBorder,
            }}
          >
            <Search size={14} color={muted} />
            <TextInput
              accessibilityLabel="Search memories"
              value={search}
              onChangeText={setSearch}
              placeholder="Search memories…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {query.isLoading ? (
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
              <Text style={{ fontSize: 13, color: muted }}>Loading memories…</Text>
            </View>
          ) : memories.length === 0 ? (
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
                {search ? "No memories match" : "No memories yet"}
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                {search
                  ? "Try a different keyword."
                  : "Capture the feeling of watching a great film."}
              </Text>
            </View>
          ) : (
            memories.map((m) => (
              <MemoryCard
                key={m.id}
                memory={m}
                palette={{
                  bg: cardBg,
                  border,
                  fg,
                  muted,
                  accent,
                }}
                isDark={isDark}
                onEdit={() => setEditing(m)}
                onDelete={() => handleDelete(m)}
                deleting={deletingIds.has(m.id)}
              />
            ))
          )}
        </View>
      </ScrollView>

      <MemorySheet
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
          backgroundColor: bg,
        }}
      />
    </View>
  );
}

type PaletteT = {
  bg: string;
  border: string;
  fg: string;
  muted: string;
  accent: string;
};

function MemoryCard({
  memory,
  palette,
  isDark,
  onEdit,
  onDelete,
  deleting,
}: {
  memory: MovieMemory;
  palette: PaletteT;
  isDark: boolean;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const moodKey = memory.mood as keyof typeof MEMORY_MOOD_NAMES | null;
  const moodColor =
    moodKey && moodKey in MEMORY_MOOD_COLORS
      ? MEMORY_MOOD_COLORS[moodKey]
      : null;
  const moodLabel =
    moodKey && moodKey in MEMORY_MOOD_NAMES ? MEMORY_MOOD_NAMES[moodKey] : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open memory ${memory.title ?? "untitled"}`}
      onPress={onEdit}
      style={({ pressed }) => ({
        borderRadius: 12,
        backgroundColor: palette.bg,
        borderWidth: 1,
        borderColor: palette.border,
        padding: 14,
        gap: 8,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {moodLabel ? (
          <View
            style={{
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 4,
              backgroundColor: moodColor
                ? isDark
                  ? `${moodColor}33`
                  : `${moodColor}22`
                : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                lineHeight: 14,
                fontWeight: "700",
                color: moodColor ?? palette.muted,
                letterSpacing: 0.4,
                textTransform: "uppercase",
                includeFontPadding: false,
              }}
            >
              {moodLabel}
            </Text>
          </View>
        ) : null}
        <Text
          style={{
            fontSize: 11,
            color: palette.muted,
            flex: 1,
          }}
        >
          {formatRelativeTime(memory.createdAt)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete memory"
          onPress={onDelete}
          disabled={deleting}
          hitSlop={6}
          style={{ padding: 4 }}
        >
          {deleting ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <Trash2 size={14} color="#ef4444" />
          )}
        </Pressable>
      </View>
      <Text
        numberOfLines={1}
        style={{ fontSize: 15, fontWeight: "700", color: palette.fg }}
      >
        {memory.title ?? "Untitled memory"}
      </Text>
      <Text
        numberOfLines={3}
        style={{ fontSize: 13, color: palette.muted, lineHeight: 18 }}
      >
        {memory.contextText}
      </Text>
      {memory.tags.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {memory.tags.slice(0, 4).map((t) => (
            <View
              key={t}
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: palette.muted,
                  includeFontPadding: false,
                }}
              >
                #{t}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}
