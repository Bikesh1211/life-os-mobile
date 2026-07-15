import { useRouter } from "expo-router";
import { NotebookPen } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { JournalRow } from "./JournalRow";
import { MoodFilterBar } from "./MoodFilterBar";
import { useDeleteJournalEntry } from "../queries";
import type { JournalEntry, Mood } from "../types";

type Props = {
  entries: JournalEntry[];
  isLoading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  moodFilter: "all" | Mood;
  onMoodFilterChange: (v: "all" | Mood) => void;
  onRefresh: () => void;
  onEntryUpdated: (entry: JournalEntry) => void;
  onEntryDeleted: (id: string) => void;
};

export function BrowseView({
  entries,
  isLoading,
  search,
  onSearchChange,
  moodFilter,
  onMoodFilterChange,
  onRefresh,
  onEntryUpdated,
  onEntryDeleted,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();
  const remove = useDeleteJournalEntry();
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const handleDeleteStart = useCallback((id: string) => {
    setDeletingIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDeleted = useCallback(
    (id: string) => {
      setDeletingIds((s) => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
      remove.mutate(id);
      onEntryDeleted(id);
    },
    [remove, onEntryDeleted],
  );

  const empty = !isLoading && entries.length === 0;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: fieldBg,
            borderRadius: 10,
            paddingHorizontal: 12,
            height: 40,
          }}
        >
          <TextInput
            value={search}
            onChangeText={onSearchChange}
            placeholder="Search entries..."
            placeholderTextColor={muted}
            style={{
              flex: 1,
              fontSize: 14,
              color: fg,
              padding: 0,
            }}
          />
        </View>
        <MoodFilterBar value={moodFilter} onChange={onMoodFilterChange} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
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
            <NotebookPen size={36} color={muted} style={{ opacity: 0.7 }} />
          </View>
          <Text style={{ fontSize: 16, fontWeight: "600", color: fg, textAlign: "center" }}>
            {search.trim()
              ? "No entries match your search"
              : moodFilter !== "all"
                ? "No entries with this mood yet"
                : "No entries yet"}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor="#3b82f6" />
          }
        >
          {entries.map((entry) => (
            <JournalRow
              key={entry.id}
              entry={entry}
              onPress={() => router.push(`/journal/${entry.id}`)}
              onDeleted={handleDeleted}
              deleting={deletingIds.has(entry.id)}
              onDeleteStart={handleDeleteStart}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}