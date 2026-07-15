import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import type { JournalEntry } from "../types";

type BookPageData = {
  date: string;
  dateLabel: string;
  entries: JournalEntry[];
};

type Props = {
  visible: boolean;
  onClose: () => void;
  pages: BookPageData[];
  onJumpToDate: (date: string) => void;
};

export function SearchOverlay({ visible, onClose, pages, onJumpToDate }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const hoverBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";

  const [query, setQuery] = useState("");
  const inputRef = useRef<TextInput>(null);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    return pages
      .filter((p): p is BookPageData => "entries" in p)
      .map((page) => {
        const matching = page.entries.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            (e.content ?? "").toLowerCase().includes(q),
        );
        return matching.length > 0 ? { ...page, entries: matching } : null;
      })
      .filter((r): r is BookPageData => r !== null);
  }, [query, pages]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", paddingTop: 60 }}>
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: bg,
              borderTopLeftRadius: 20, borderTopRightRadius: 20,
              maxHeight: "80%", marginHorizontal: 12,
              overflow: "hidden",
            }}
          >
            <View style={{
              flexDirection: "row", alignItems: "center", gap: 10,
              paddingHorizontal: 16, paddingVertical: 12,
              borderBottomWidth: 1, borderBottomColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
            }}>
              <TextInput
                ref={inputRef}
                value={query}
                onChangeText={setQuery}
                placeholder="Search entries..."
                placeholderTextColor={muted}
                style={{ flex: 1, fontSize: 15, color: fg, padding: 0 }}
                autoFocus
              />
              <Pressable onPress={onClose} style={{ padding: 6, borderRadius: 6, backgroundColor: fieldBg }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: muted }}>ESC</Text>
              </Pressable>
            </View>

            <FlatList
              data={results}
              keyExtractor={(item) => item.date}
              contentContainerStyle={{ paddingVertical: 8 }}
              ListEmptyComponent={
                <Text style={{ fontSize: 13, color: muted, textAlign: "center", paddingVertical: 40 }}>
                  {query.trim() ? "No matching entries" : "Start typing to search"}
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => { onJumpToDate(item.date); onClose(); }}
                  style={({ pressed }) => ({
                    paddingHorizontal: 16, paddingVertical: 10,
                    backgroundColor: pressed ? hoverBg : "transparent",
                  })}
                >
                  <Text style={{ fontSize: 13, fontWeight: "700", color: fg }}>{item.dateLabel}</Text>
                  {item.entries.slice(0, 3).map((entry) => (
                    <Text key={entry.id} numberOfLines={1} style={{ fontSize: 12, color: muted, marginTop: 2 }}>
                      {entry.title}
                    </Text>
                  ))}
                  {item.entries.length > 3 && (
                    <Text style={{ fontSize: 11, color: muted, marginTop: 2 }}>
                      +{item.entries.length - 3} more
                    </Text>
                  )}
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}