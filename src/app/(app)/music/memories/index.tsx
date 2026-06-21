import { BookHeart, Plus, Search, Trash2 } from "lucide-react-native";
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
import { MusicTabStrip } from "@/modules/music/components/MusicTabStrip";
import { AlbumArt } from "@/modules/music/components/AlbumArt";
import { MOOD_COLORS, MOOD_NAMES } from "@/modules/music/constants";
import {
  useCreateMusicMemory,
  useDeleteMusicMemory,
  useMusicMemories,
  useUpdateMusicMemory,
} from "@/modules/music/queries";
import type { Mood, MusicMemory } from "@/modules/music/types";
import { formatRelativeTime } from "@/modules/music/utils";

export default function MusicMemories() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState<"all" | Mood>("all");

  const query = useMusicMemories();
  const create = useCreateMusicMemory();
  const update = useUpdateMusicMemory();
  const remove = useDeleteMusicMemory();

  const memories = useMemo(() => {
    const list = query.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((m) => {
      if (moodFilter !== "all" && m.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        m.title?.toLowerCase().includes(q) ||
        m.contextText.toLowerCase().includes(q)
      );
    });
  }, [query.data, search, moodFilter]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleDelete = useCallback(
    (m: MusicMemory) => {
      Alert.alert("Delete memory?", "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => remove.mutate(m.id),
        },
      ]);
    },
    [remove],
  );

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
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, gap: 8 }}>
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
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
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
              <BookHeart size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {moodFilter !== "all" || search ? "No memories match" : "No memories yet"}
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Add a memory from the dashboard by tapping the music note.
              </Text>
            </View>
          ) : (
            memories.map((m) => {
              const moodKey = m.mood as keyof typeof MOOD_NAMES | null;
              const moodColor = moodKey && moodKey in MOOD_COLORS ? MOOD_COLORS[moodKey] : null;
              const moodLabel = moodKey && moodKey in MOOD_NAMES ? MOOD_NAMES[moodKey] : null;
              return (
                <View
                  key={m.id}
                  style={{
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                    padding: 14,
                    gap: 8,
                  }}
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
                            color: moodColor ?? muted,
                            letterSpacing: 0.4,
                            textTransform: "uppercase",
                            includeFontPadding: false,
                          }}
                        >
                          {moodLabel}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={{ fontSize: 11, color: muted, flex: 1 }}>
                      {formatRelativeTime(m.createdAt)}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Delete memory"
                      onPress={() => handleDelete(m)}
                      hitSlop={6}
                      style={{ padding: 4 }}
                    >
                      <Trash2 size={14} color="#ef4444" />
                    </Pressable>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 15, fontWeight: "700", color: fg }}
                  >
                    {m.title ?? "Untitled memory"}
                  </Text>
                  <Text
                    numberOfLines={3}
                    style={{ fontSize: 13, color: muted, lineHeight: 18 }}
                  >
                    {m.contextText}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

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

const _accent = "#3b82f6";
