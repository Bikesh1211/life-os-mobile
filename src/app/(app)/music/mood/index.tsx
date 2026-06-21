import { Plus, Smile, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import {
  useCreateMusicMood,
  useDeleteMusicMood,
  useMusicMood,
} from "@/modules/music/queries";
import { MOOD_COLORS, MOOD_NAMES } from "@/modules/music/constants";
import type { Mood, MoodEntry } from "@/modules/music/types";
import { formatRelativeTime } from "@/modules/music/utils";

export default function MusicMood() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [createOpen, setCreateOpen] = useState(false);
  const [mood, setMood] = useState<Mood>("happy");
  const [note, setNote] = useState("");

  const query = useMusicMood();
  const create = useCreateMusicMood();
  const remove = useDeleteMusicMood();

  const entries = query.data ?? [];

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleDelete = (e: MoodEntry) => {
    Alert.alert("Delete mood entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove.mutate(e.id) },
    ]);
  };

  const handleSubmit = async () => {
    try {
      await create.mutateAsync({ mood, note: note.trim() || undefined });
      setNote("");
      setMood("happy");
      setCreateOpen(false);
    } catch {}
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
              Mood
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {entries.length} entry{entries.length !== 1 ? "ies" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log mood"
            onPress={() => setCreateOpen(true)}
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
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff", includeFontPadding: false }}>
              Log
            </Text>
          </Pressable>
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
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
          ) : entries.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Smile size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No mood entries yet
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Track how music makes you feel.
              </Text>
            </View>
          ) : (
            entries.map((e) => {
              const color = MOOD_COLORS[e.mood as Mood] ?? "#6b7280";
              return (
                <View
                  key={e.id}
                  style={{
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                    borderLeftWidth: 3,
                    borderLeftColor: color,
                    padding: 14,
                    gap: 6,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 4,
                        backgroundColor: isDark ? `${color}33` : `${color}22`,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "700",
                          color,
                          textTransform: "uppercase",
                          letterSpacing: 0.4,
                          includeFontPadding: false,
                        }}
                      >
                        {MOOD_NAMES[e.mood as Mood] ?? e.mood}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: muted, flex: 1 }}>
                      {formatRelativeTime(e.date)}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Delete mood"
                      onPress={() => handleDelete(e)}
                      hitSlop={6}
                      style={{ padding: 4 }}
                    >
                      <Trash2 size={14} color="#ef4444" />
                    </Pressable>
                  </View>
                  {e.note ? (
                    <Text numberOfLines={2} style={{ fontSize: 13, color: muted }}>
                      {e.note}
                    </Text>
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal
        visible={createOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCreateOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "flex-end",
            }}
          >
            <Pressable
              accessibilityLabel="Dismiss"
              onPress={() => setCreateOpen(false)}
              style={{ flex: 1 }}
            />
            <View
              style={{
                backgroundColor: cardBg,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingTop: 8,
                paddingBottom: 24,
                paddingHorizontal: 20,
                gap: 12,
              }}
            >
              <View style={{ alignItems: "center", paddingVertical: 8 }}>
                <View
                  style={{
                    width: 36,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: muted,
                    opacity: 0.4,
                  }}
                />
              </View>
              <Text style={{ fontSize: 18, fontWeight: "700", color: fg }}>
                How does music make you feel?
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {Object.keys(MOOD_NAMES).map((m) => {
                  const moodKey = m as Mood;
                  const active = mood === moodKey;
                  const color = MOOD_COLORS[moodKey];
                  return (
                    <Pressable
                      key={moodKey}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setMood(moodKey)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: active
                          ? isDark
                            ? `${color}33`
                            : `${color}22`
                          : isDark
                            ? "rgba(255,255,255,0.06)"
                            : "rgba(0,0,0,0.05)",
                        borderWidth: 1,
                        borderColor: active ? color : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "700",
                          color: active ? color : muted,
                        }}
                      >
                        {MOOD_NAMES[moodKey]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                accessibilityLabel="Mood note"
                value={note}
                onChangeText={setNote}
                placeholder="What made you feel this way?"
                placeholderTextColor={muted}
                multiline
                numberOfLines={3}
                style={{
                  color: fg,
                  fontSize: 14,
                  minHeight: 72,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  textAlignVertical: "top",
                }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Log mood"
                onPress={handleSubmit}
                disabled={create.isPending}
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: create.isPending ? `${accent}55` : accent,
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                  {create.isPending ? "Logging…" : "Log Mood"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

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
