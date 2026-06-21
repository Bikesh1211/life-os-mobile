import { Notebook, Plus, Search, Trash2 } from "lucide-react-native";
import { useMemo, useState } from "react";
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
  useCreateMusicJournal,
  useDeleteMusicJournal,
  useMusicJournal,
  useUpdateMusicJournal,
} from "@/modules/music/queries";
import type { MusicJournalEntry } from "@/modules/music/types";
import { formatRelativeTime } from "@/modules/music/utils";

export default function MusicJournal() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState<MusicJournalEntry | null>(null);
  const [entry, setEntry] = useState("");

  const query = useMusicJournal();
  const create = useCreateMusicJournal();
  const update = useUpdateMusicJournal();
  const remove = useDeleteMusicJournal();

  const items = useMemo(() => {
    const list = query.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((j) =>
      j.journalEntry.toLowerCase().includes(q) ||
      j.location?.toLowerCase().includes(q) ||
      j.mood?.toLowerCase().includes(q),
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

  const handleDelete = (j: MusicJournalEntry) => {
    Alert.alert("Delete journal entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove.mutate(j.id) },
    ]);
  };

  const openCreate = () => {
    setEntry("");
    setContent("");
    setEditing(null);
    setCreateOpen(true);
  };
  const openEdit = (j: MusicJournalEntry) => {
    setEntry(j.journalEntry);
    setContent(j.location ?? "");
    setEditing(j);
    setCreateOpen(true);
  };
  const close = () => {
    setCreateOpen(false);
    setEditing(null);
  };
  const handleSubmit = async () => {
    if (!entry.trim()) return;
    try {
      if (editing) {
        await update.mutateAsync({
          id: editing.id,
          data: {
            journalEntry: entry.trim(),
            location: content.trim() || undefined,
          },
        });
      } else {
        await create.mutateAsync({
          journalEntry: entry.trim(),
          location: content.trim() || undefined,
        });
      }
      close();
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
              Journal
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {items.length} entry{items.length !== 1 ? "ies" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New journal entry"
            onPress={openCreate}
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
              accessibilityLabel="Search journal"
              value={search}
              onChangeText={setSearch}
              placeholder="Search journal…"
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
          ) : items.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Notebook size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No journal entries
              </Text>
            </View>
          ) : (
            items.map((j) => (
              <Pressable
                key={j.id}
                accessibilityRole="button"
                accessibilityLabel={`Open journal entry`}
                onPress={() => openEdit(j)}
                style={({ pressed }) => ({
                  borderRadius: 12,
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: border,
                  padding: 14,
                  gap: 6,
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <Text
                  numberOfLines={4}
                  style={{ fontSize: 14, color: fg, lineHeight: 20 }}
                >
                  {j.journalEntry}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 4,
                  }}
                >
                  <Text style={{ fontSize: 10, color: muted }}>
                    {formatRelativeTime(j.createdAt)} {j.location ? `· ${j.location}` : ""}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete journal entry"
                    onPress={() => handleDelete(j)}
                    hitSlop={6}
                    style={{ padding: 4 }}
                  >
                    <Trash2 size={12} color="#ef4444" />
                  </Pressable>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={createOpen}
        transparent
        animationType="slide"
        onRequestClose={close}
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
            <Pressable accessibilityLabel="Dismiss" onPress={close} style={{ flex: 1 }} />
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
                {editing ? "Edit Journal Entry" : "New Journal Entry"}
              </Text>
              <TextInput
                accessibilityLabel="Journal entry"
                value={entry}
                onChangeText={setEntry}
                placeholder="What did this song mean to you?"
                placeholderTextColor={muted}
                multiline
                numberOfLines={6}
                autoFocus
                style={{
                  color: fg,
                  fontSize: 14,
                  minHeight: 120,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  textAlignVertical: "top",
                }}
              />
              <TextInput
                accessibilityLabel="Location"
                value={content}
                onChangeText={setContent}
                placeholder="Location (optional)"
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save journal entry"
                onPress={handleSubmit}
                disabled={create.isPending || update.isPending}
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: create.isPending || update.isPending ? `${accent}55` : accent,
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                  {create.isPending || update.isPending ? "Saving…" : "Save"}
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
