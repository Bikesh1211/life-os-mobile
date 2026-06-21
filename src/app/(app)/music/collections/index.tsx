import { Disc3, Plus, Search, Trash2 } from "lucide-react-native";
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
  useCreateMusicCollection,
  useDeleteMusicCollection,
  useMusicCollections,
} from "@/modules/music/queries";
import type { MusicCollection } from "@/modules/music/types";
import { formatRelativeTime } from "@/modules/music/utils";

export default function MusicCollections() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const query = useMusicCollections();
  const create = useCreateMusicCollection();
  const remove = useDeleteMusicCollection();

  const collections = (query.data ?? []).filter((c) => {
    const s = search.trim().toLowerCase();
    if (!s) return true;
    return (
      c.title.toLowerCase().includes(s) ||
      c.description?.toLowerCase().includes(s)
    );
  });

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#06b6d4" : "#0891b2";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleSubmit = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync({
        title: name.trim(),
        description: description.trim() || undefined,
      });
      setName("");
      setDescription("");
      setCreateOpen(false);
    } catch {}
  };
  const handleDelete = (c: MusicCollection) => {
    Alert.alert("Delete collection?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove.mutate(c.id) },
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
              Collections
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {collections.length} collection{collections.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New collection"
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
              accessibilityLabel="Search collections"
              value={search}
              onChangeText={setSearch}
              placeholder="Search collections…"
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
          ) : collections.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Disc3 size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No collections yet
              </Text>
            </View>
          ) : (
            collections.map((c) => (
              <View
                key={c.id}
                style={{
                  borderRadius: 12,
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: border,
                  padding: 14,
                  gap: 6,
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
                    numberOfLines={1}
                    style={{ fontSize: 15, fontWeight: "700", color: fg, flex: 1 }}
                  >
                    {c.title}
                  </Text>
                  {c.isSmart ? (
                    <View
                      style={{
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 4,
                        backgroundColor: isDark ? "rgba(168,85,247,0.20)" : "rgba(168,85,247,0.10)",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "700",
                          color: "#a855f7",
                          textTransform: "uppercase",
                          includeFontPadding: false,
                        }}
                      >
                        Smart
                      </Text>
                    </View>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete collection"
                    onPress={() => handleDelete(c)}
                    hitSlop={6}
                    style={{ padding: 4 }}
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </Pressable>
                </View>
                {c.description ? (
                  <Text numberOfLines={2} style={{ fontSize: 12, color: muted }}>
                    {c.description}
                  </Text>
                ) : null}
                <Text style={{ fontSize: 10, color: muted }}>
                  Created {formatRelativeTime(c.createdAt)}
                </Text>
              </View>
            ))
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
                New collection
              </Text>
              <TextInput
                accessibilityLabel="Collection title"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Late night jazz"
                placeholderTextColor={muted}
                autoFocus
                style={{
                  color: fg,
                  fontSize: 16,
                  fontWeight: "600",
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              />
              <TextInput
                accessibilityLabel="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Description (optional)"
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
                accessibilityLabel="Create collection"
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
                  {create.isPending ? "Creating…" : "Create"}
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
