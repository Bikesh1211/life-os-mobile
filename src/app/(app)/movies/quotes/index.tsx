import { useState } from "react";
import { Plus, Quote, Search, Trash2, X } from "lucide-react-native";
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
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import {
  useCreateQuote,
  useDeleteQuote,
  useMoviesQuotes,
  useUpdateQuote,
} from "@/modules/movies/queries";
import type { MovieQuote } from "@/modules/movies/types";
import { formatRelativeTime } from "@/modules/movies/utils";

type QuoteFormValues = {
  quote: string;
  character: string;
  timestamp: string;
  personalMeaning: string;
};

function defaultValues(initial: MovieQuote | null): QuoteFormValues {
  if (initial) {
    return {
      quote: initial.quote,
      character: initial.character ?? "",
      timestamp: initial.timestamp ?? "",
      personalMeaning: initial.personalMeaning ?? "",
    };
  }
  return { quote: "", character: "", timestamp: "", personalMeaning: "" };
}

export default function MoviesQuotes() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<MovieQuote | null>(null);
  const [quote, setQuote] = useState("");
  const [character, setCharacter] = useState("");
  const [timestamp, setTimestamp] = useState("");
  const [personalMeaning, setPersonalMeaning] = useState("");

  const query = useMoviesQuotes();
  const create = useCreateQuote();
  const update = useUpdateQuote();
  const remove = useDeleteQuote();

  const quotes = (query.data ?? []).filter((q) => {
    const s = search.trim().toLowerCase();
    if (!s) return true;
    return (
      q.quote.toLowerCase().includes(s) ||
      q.character?.toLowerCase().includes(s) ||
      q.personalMeaning?.toLowerCase().includes(s)
    );
  });

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const openCreate = () => {
    setQuote("");
    setCharacter("");
    setTimestamp("");
    setPersonalMeaning("");
    setEditing(null);
    setCreateOpen(true);
  };
  const openEdit = (q: MovieQuote) => {
    setQuote(q.quote);
    setCharacter(q.character ?? "");
    setTimestamp(q.timestamp ?? "");
    setPersonalMeaning(q.personalMeaning ?? "");
    setEditing(q);
    setCreateOpen(true);
  };
  const close = () => {
    setCreateOpen(false);
    setEditing(null);
  };
  const handleSubmit = async () => {
    if (!quote.trim()) return;
    try {
      if (editing) {
        await update.mutateAsync({
          id: editing.id,
          data: {
            quote: quote.trim(),
            character: character.trim() || undefined,
            timestamp: timestamp.trim() || undefined,
            personalMeaning: personalMeaning.trim() || undefined,
          },
        });
      } else {
        await create.mutateAsync({
          quote: quote.trim(),
          character: character.trim() || undefined,
          timestamp: timestamp.trim() || undefined,
          personalMeaning: personalMeaning.trim() || undefined,
        });
      }
      close();
    } catch {}
  };
  const handleDelete = (q: MovieQuote) => {
    Alert.alert("Delete quote?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove.mutate(q.id),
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
              Quotes
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {quotes.length} quote{quotes.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New quote"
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
              accessibilityLabel="Search quotes"
              value={search}
              onChangeText={setSearch}
              placeholder="Search quotes…"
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
          ) : quotes.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Quote size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No quotes saved
              </Text>
            </View>
          ) : (
            quotes.map((q) => (
              <Pressable
                key={q.id}
                accessibilityRole="button"
                accessibilityLabel={`Open quote ${q.quote.slice(0, 30)}`}
                onPress={() => openEdit(q)}
                style={({ pressed }) => ({
                  borderRadius: 12,
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: border,
                  padding: 14,
                  gap: 8,
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                  <Quote size={18} color={muted} style={{ marginTop: 2 }} />
                  <Text
                    numberOfLines={4}
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontStyle: "italic",
                      color: fg,
                      lineHeight: 20,
                    }}
                  >
                    {q.quote}
                  </Text>
                </View>
                {(q.character || q.timestamp) && (
                  <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                    {q.character ? `— ${q.character}` : ""}
                    {q.timestamp ? ` · ${q.timestamp}` : ""}
                  </Text>
                )}
                {q.personalMeaning ? (
                  <Text
                    numberOfLines={2}
                    style={{ fontSize: 12, color: muted }}
                  >
                    {q.personalMeaning}
                  </Text>
                ) : null}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 4,
                  }}
                >
                  <Text style={{ fontSize: 10, color: muted }}>
                    {formatRelativeTime(q.createdAt)}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete quote"
                    onPress={() => handleDelete(q)}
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
                maxHeight: "92%",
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
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 18, fontWeight: "700", color: fg }}>
                  {editing ? "Edit Quote" : "New Quote"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={close}
                  hitSlop={8}
                  style={{
                    padding: 6,
                    borderRadius: 999,
                    backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                  }}
                >
                  <X size={18} color={muted} />
                </Pressable>
              </View>
              <TextInput
                accessibilityLabel="Quote text"
                value={quote}
                onChangeText={setQuote}
                placeholder="The quote…"
                placeholderTextColor={muted}
                multiline
                numberOfLines={4}
                style={{
                  color: fg,
                  fontSize: 14,
                  minHeight: 80,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  textAlignVertical: "top",
                }}
              />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  accessibilityLabel="Character"
                  value={character}
                  onChangeText={setCharacter}
                  placeholder="Character (optional)"
                  placeholderTextColor={muted}
                  style={{
                    flex: 1,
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
                  accessibilityLabel="Timestamp"
                  value={timestamp}
                  onChangeText={setTimestamp}
                  placeholder="e.g. 1:23:45"
                  placeholderTextColor={muted}
                  style={{
                    flex: 1,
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
              </View>
              <TextInput
                accessibilityLabel="Personal meaning"
                value={personalMeaning}
                onChangeText={setPersonalMeaning}
                placeholder="Why this matters to you (optional)"
                placeholderTextColor={muted}
                multiline
                numberOfLines={3}
                style={{
                  color: fg,
                  fontSize: 14,
                  minHeight: 64,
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
                accessibilityLabel="Save quote"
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
