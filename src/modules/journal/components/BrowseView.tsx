import { useRouter } from "expo-router";
import {
  CalendarDays,
  Flame,
  LibraryBig,
  NotebookPen,
  Pin,
  Search,
  X,
} from "lucide-react-native";
import { useMemo } from "react";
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

import { ACCENT } from "../constants";
import type { JournalEntry, JournalFilter, JournalStats, MoodFilter } from "../types";
import { entryDate, tagCounts } from "../utils";
import { CollectionFilterBar } from "./CollectionFilterBar";
import { JournalRow } from "./JournalRow";
import { MoodFilterBar } from "./MoodFilterBar";
import { StatCard } from "./StatCard";
import { TagFilterBar } from "./TagFilterBar";

type Props = {
  entries: JournalEntry[];
  stats: JournalStats;
  isLoading: boolean;
  isRefreshing: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  moodFilter: MoodFilter;
  onMoodFilterChange: (value: MoodFilter) => void;
  collection: JournalFilter;
  onCollectionChange: (value: JournalFilter) => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onRefresh: () => void;
  onTogglePin: (entry: JournalEntry) => void;
  onTogglePrivate: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
  busyIds: Set<string>;
};

export function BrowseView({
  entries,
  stats,
  isLoading,
  isRefreshing,
  search,
  onSearchChange,
  moodFilter,
  onMoodFilterChange,
  collection,
  onCollectionChange,
  selectedTag,
  onSelectTag,
  onRefresh,
  onTogglePin,
  onTogglePrivate,
  onDelete,
  busyIds,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  const counts = useMemo(
    () => ({
      all: entries.length,
      pinned: entries.filter((e) => e.isPinned).length,
      private: entries.filter((e) => e.isPrivate).length,
    }),
    [entries],
  );

  const tags = useMemo(() => tagCounts(entries), [entries]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries
      .filter((entry) => {
        if (collection === "pinned" && !entry.isPinned) return false;
        if (collection === "private" && !entry.isPrivate) return false;
        if (moodFilter !== "all" && entry.mood !== moodFilter) return false;
        if (selectedTag && !(entry.tags ?? []).includes(selectedTag)) return false;
        if (
          query &&
          !entry.title.toLowerCase().includes(query) &&
          !(entry.content ?? "").toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      })
      // Pinned entries float to the top, then newest first — as on the web.
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return entryDate(b).getTime() - entryDate(a).getTime();
      });
  }, [entries, search, collection, moodFilter, selectedTag]);

  const empty = !isLoading && visible.length === 0;
  const filtering =
    search.trim().length > 0 ||
    moodFilter !== "all" ||
    selectedTag !== null ||
    collection !== "all";

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 10 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <StatCard
            icon={<LibraryBig size={15} color={ACCENT} />}
            label="Total"
            value={stats.totalEntries}
            tint={ACCENT}
          />
          <StatCard
            icon={<Flame size={15} color="#f97316" />}
            label="Streak"
            value={`${stats.streak}d`}
            tint="#f97316"
          />
          <StatCard
            icon={<CalendarDays size={15} color="#a855f7" />}
            label="This month"
            value={stats.thisMonth}
            tint="#a855f7"
          />
          <StatCard
            icon={<Pin size={15} color="#eab308" />}
            label="Pinned"
            value={stats.pinnedCount}
            tint="#eab308"
          />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: fieldBg,
            borderRadius: 10,
            paddingHorizontal: 12,
            height: 40,
          }}
        >
          <Search size={15} color={muted} />
          <TextInput
            accessibilityLabel="Search entries"
            value={search}
            onChangeText={onSearchChange}
            placeholder="Search entries…"
            placeholderTextColor={muted}
            style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
          />
          {search.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => onSearchChange("")}
              hitSlop={8}
            >
              <X size={14} color={muted} />
            </Pressable>
          ) : null}
        </View>

        <CollectionFilterBar
          value={collection}
          onChange={onCollectionChange}
          counts={counts}
        />
      </View>

      <MoodFilterBar value={moodFilter} onChange={onMoodFilterChange} />

      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <TagFilterBar tags={tags} selected={selectedTag} onSelect={onSelectTag} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="small" color={ACCENT} />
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
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={ACCENT}
            />
          }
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
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            {filtering ? "No matching entries" : "No entries yet"}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: muted,
              textAlign: "center",
              marginTop: 6,
              maxWidth: 280,
              lineHeight: 18,
            }}
          >
            {filtering
              ? "Try clearing a filter or searching for something else."
              : "Write your first reflection to start the archive."}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingTop: 12,
            paddingBottom: contentBottom + 24,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={ACCENT}
            />
          }
        >
          <Text style={{ fontSize: 12, color: muted, fontWeight: "600" }}>
            {visible.length} {visible.length === 1 ? "entry" : "entries"}
            {selectedTag ? ` · #${selectedTag}` : ""}
          </Text>
          {visible.map((entry) => (
            <JournalRow
              key={entry.id}
              entry={entry}
              busy={busyIds.has(entry.id)}
              onPress={() => router.push(`/journal/${entry.id}`)}
              onTogglePin={onTogglePin}
              onTogglePrivate={onTogglePrivate}
              onDelete={onDelete}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
