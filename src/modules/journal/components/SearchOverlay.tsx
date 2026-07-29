import { Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES, MOOD_ORDER } from "../constants";
import type { BookPageData } from "../hooks/useBookData";
import { READER_THEMES, type ReaderTheme } from "../reader";
import type { JournalEntry, Mood } from "../types";

type EntryPage = Extract<BookPageData, { type: "entry" }>;

type Props = {
  visible: boolean;
  onClose: () => void;
  pages: BookPageData[];
  onJumpToDate: (date: string) => void;
  theme: ReaderTheme;
};

export function SearchOverlay({
  visible,
  onClose,
  pages,
  onJumpToDate,
  theme,
}: Props) {
  const colors = READER_THEMES[theme];
  const [query, setQuery] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [tag, setTag] = useState<string | null>(null);

  // Reopening the search starts clean, as it does on the web.
  const [wasVisible, setWasVisible] = useState(visible);
  if (wasVisible !== visible) {
    setWasVisible(visible);
    if (!visible) {
      setQuery("");
      setMood(null);
      setTag(null);
    }
  }

  const entryPages = useMemo(
    () => pages.filter((p): p is EntryPage => p.type === "entry"),
    [pages],
  );

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const page of entryPages) {
      for (const entry of page.entries) {
        for (const t of entry.tags ?? []) tags.add(t);
      }
    }
    return Array.from(tags).sort();
  }, [entryPages]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    return entryPages
      .map((page) => {
        const matching = page.entries.filter((entry: JournalEntry) => {
          if (mood && entry.mood !== mood) return false;
          if (tag && !(entry.tags ?? []).includes(tag)) return false;
          if (
            q &&
            !entry.title.toLowerCase().includes(q) &&
            !(entry.content ?? "").toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        });
        return matching.length > 0 ? { ...page, entries: matching } : null;
      })
      .filter((p): p is EntryPage => p !== null);
  }, [entryPages, query, mood, tag]);

  const hasFilter = query.trim().length > 0 || mood !== null || tag !== null;

  if (!visible) return null;

  return (
    <View style={{ position: "absolute", inset: 0 }}>
      <Pressable
        accessibilityLabel="Dismiss search"
        onPress={onClose}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          justifyContent: "flex-end",
        }}
        pointerEvents="box-none"
      >
        <View
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            borderWidth: 1,
            borderColor: colors.border,
            maxHeight: "85%",
            overflow: "hidden",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Search size={16} color={colors.muted} />
            <TextInput
              accessibilityLabel="Search entries"
              value={query}
              onChangeText={setQuery}
              placeholder="Search titles or content…"
              placeholderTextColor={colors.muted}
              style={{ flex: 1, fontSize: 15, color: colors.text, padding: 0 }}
              autoFocus
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close search"
              onPress={onClose}
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <X size={16} color={colors.muted} />
            </Pressable>
          </View>

          <View style={{ paddingTop: 12, gap: 10 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: colors.muted,
                paddingHorizontal: 16,
              }}
            >
              MOOD
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
            >
              {MOOD_ORDER.map((m) => {
                const active = mood === m;
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`Filter by ${MOOD_NAMES[m]}`}
                    onPress={() => setMood(active ? null : m)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: active ? MOOD_COLORS[m] : colors.border,
                      backgroundColor: active ? `${MOOD_COLORS[m]}22` : "transparent",
                    }}
                  >
                    <Text style={{ fontSize: 12 }}>{MOOD_EMOJIS[m]}</Text>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: active ? "700" : "500",
                        color: active ? MOOD_COLORS[m] : colors.muted,
                      }}
                    >
                      {MOOD_NAMES[m]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {allTags.length > 0 ? (
              <>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    paddingHorizontal: 16,
                  }}
                >
                  TAGS
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ flexGrow: 0 }}
                  contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
                >
                  {allTags.slice(0, 20).map((t) => {
                    const active = tag === t;
                    return (
                      <Pressable
                        key={t}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={`Filter by tag ${t}`}
                        onPress={() => setTag(active ? null : t)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: active ? colors.text : colors.border,
                          backgroundColor: active ? `${colors.text}18` : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: active ? "700" : "500",
                            color: active ? colors.text : colors.muted,
                          }}
                        >
                          #{t}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : null}
          </View>

          <FlatList
            data={results}
            keyExtractor={(item) => item.date}
            keyboardShouldPersistTaps="handled"
            style={{ marginTop: 8 }}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListEmptyComponent={
              <Text
                style={{
                  fontSize: 13,
                  color: colors.muted,
                  textAlign: "center",
                  paddingVertical: 36,
                }}
              >
                {hasFilter ? "No matching entries" : "Start typing or pick a filter"}
              </Text>
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Jump to ${item.dateLabel}`}
                onPress={() => {
                  onJumpToDate(item.date);
                  onClose();
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  backgroundColor: pressed ? `${colors.muted}22` : "transparent",
                })}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.text }}>
                  {item.dateLabel}
                </Text>
                {item.entries.slice(0, 3).map((entry) => (
                  <Text
                    key={entry.id}
                    numberOfLines={1}
                    style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}
                  >
                    {entry.mood ? `${MOOD_EMOJIS[entry.mood]} ` : ""}
                    {entry.title}
                  </Text>
                ))}
                {item.entries.length > 3 ? (
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                    +{item.entries.length - 3} more
                  </Text>
                ) : null}
              </Pressable>
            )}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
