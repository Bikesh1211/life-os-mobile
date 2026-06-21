import { Plus, Target, Trash2 } from "lucide-react-native";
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
  useCreateMusicGoal,
  useDeleteMusicGoal,
  useMusicGoals,
} from "@/modules/music/queries";
import type { MusicGoalConfig } from "@/modules/music/types";

export default function MusicGoals() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [createOpen, setCreateOpen] = useState(false);
  const [targetType, setTargetType] = useState("albums");
  const [targetValue, setTargetValue] = useState("");
  const [targetCount, setTargetCount] = useState("");

  const query = useMusicGoals();
  const create = useCreateMusicGoal();
  const remove = useDeleteMusicGoal();

  const goals = query.data ?? [];

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleSubmit = async () => {
    const count = Number(targetCount) || undefined;
    try {
      await create.mutateAsync({
        goalId: `goal-${Date.now()}`,
        targetType,
        targetValue: targetValue.trim() || undefined,
        targetCount: count,
      });
      setTargetValue("");
      setTargetCount("");
      setCreateOpen(false);
    } catch {}
  };
  const handleDelete = (g: MusicGoalConfig) => {
    Alert.alert("Delete goal?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove.mutate(g.id) },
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
              Goals
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {goals.length} music goal{goals.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New goal"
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
              New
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
              <Target size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No music goals
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Set listening targets to stay motivated.
              </Text>
            </View>
          ) : (
            goals.map((g) => {
              const progress = g.targetCount ? Math.min(1, g.currentCount / g.targetCount) : 0;
              return (
                <View
                  key={g.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        color: accent,
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: 0.6,
                        includeFontPadding: false,
                      }}
                    >
                      {g.targetType}
                      {g.targetValue ? ` · ${g.targetValue}` : ""}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Delete goal"
                      onPress={() => handleDelete(g)}
                      hitSlop={6}
                      style={{ padding: 4 }}
                    >
                      <Trash2 size={14} color="#ef4444" />
                    </Pressable>
                  </View>
                  <Text style={{ fontSize: 22, fontWeight: "800", color: fg }}>
                    {g.currentCount} <Text style={{ fontSize: 14, color: muted, fontWeight: "600" }}>/ {g.targetCount ?? "—"}</Text>
                  </Text>
                  <View
                    style={{
                      height: 6,
                      borderRadius: 3,
                      overflow: "hidden",
                      backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6",
                    }}
                  >
                    <View
                      style={{
                        height: "100%",
                        width: `${progress * 100}%`,
                        backgroundColor: accent,
                      }}
                    />
                  </View>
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
                New music goal
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {["albums", "tracks", "genres", "countries"].map((t) => {
                  const active = targetType === t;
                  return (
                    <Pressable
                      key={t}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setTargetType(t)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 999,
                        backgroundColor: active
                          ? isDark ? "rgba(96,165,250,0.18)" : "rgba(37,99,235,0.10)"
                          : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                        borderWidth: 1,
                        borderColor: active ? accent : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "600",
                          color: active ? accent : muted,
                        }}
                      >
                        {t}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                accessibilityLabel="Target value"
                value={targetValue}
                onChangeText={setTargetValue}
                placeholder="Genre or country (optional)"
                placeholderTextColor={muted}
                style={{
                  color: fg,
                  fontSize: 14,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              />
              <TextInput
                accessibilityLabel="Target count"
                value={targetCount}
                onChangeText={setTargetCount}
                placeholder="Target count"
                placeholderTextColor={muted}
                keyboardType="numeric"
                style={{
                  color: fg,
                  fontSize: 14,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create goal"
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
                  {create.isPending ? "Creating…" : "Create Goal"}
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
