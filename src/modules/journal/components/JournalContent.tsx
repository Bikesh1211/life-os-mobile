import { useRouter } from "expo-router";
import { BookMarked, CalendarDays, ChartBar, History, LibraryBig, Pin, ScrollText } from "lucide-react-native";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { QuickJournalInput } from "./QuickJournalInput";
import { BrowseView } from "./BrowseView";
import { StoryView } from "./StoryView";
import { TimelineView } from "./TimelineView";
import { CalendarView } from "./CalendarView";
import { PinnedView } from "./PinnedView";
import { InsightsPanel } from "./InsightsPanel";
import { BookView } from "./BookView";
import { useJournalEntries, useJournalStats } from "../queries";
import type { JournalEntry, Mood } from "../types";

type TabId = "story" | "browse" | "timeline" | "calendar" | "pinned" | "insights" | "book";

type TabDef = {
  id: TabId;
  label: string;
  icon: typeof ScrollText;
};

const TABS: TabDef[] = [
  { id: "story", label: "Story", icon: ScrollText },
  { id: "browse", label: "Browse", icon: LibraryBig },
  { id: "timeline", label: "Timeline", icon: History },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "pinned", label: "Pinned", icon: Pin },
  { id: "insights", label: "Insights", icon: ChartBar },
  { id: "book", label: "Book View", icon: BookMarked },
];

export function JournalContent() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const tabBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const activeTabBg = isDark ? "rgba(59,130,246,0.15)" : "rgba(59,130,246,0.1)";
  const activeTabFg = "#3b82f6";
  const { contentTop, contentBottom } = useChromeInsets();

  const [activeTab, setActiveTab] = useState<TabId>("browse");
  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState<"all" | Mood>("all");
  const [bookViewOpen, setBookViewOpen] = useState(false);
  const [localEntries, setLocalEntries] = useState<JournalEntry[] | null>(null);

  const list = useJournalEntries({
    search: search.trim() || undefined,
    mood: moodFilter === "all" ? undefined : moodFilter,
    sortBy: "createdAt",
    sortOrder: "desc",
    limit: 200,
  });
  const stats = useJournalStats();

  const entries = localEntries ?? list.data ?? [];

  const handleEntryCreated = useCallback((entry: JournalEntry) => {
    setLocalEntries((prev) => (prev ? [entry, ...prev] : null));
    list.refetch();
  }, [list]);

  const handleEntryUpdated = useCallback((entry: JournalEntry) => {
    setLocalEntries((prev) => {
      if (!prev) return null;
      return prev.map((e) => (e.id === entry.id ? entry : e));
    });
    list.refetch();
  }, [list]);

  const handleEntryDeleted = useCallback((id: string) => {
    setLocalEntries((prev) => {
      if (!prev) return null;
      return prev.filter((e) => e.id !== id);
    });
    list.refetch();
  }, [list]);

  const handleRefresh = useCallback(() => {
    setLocalEntries(null);
    list.refetch();
    stats.refetch();
  }, [list, stats]);

  const tabScrollRef = useRef<ScrollView>(null);

  const onTabChange = useCallback((tab: TabId) => {
    if (tab === "book") {
      setBookViewOpen(true);
      return;
    }
    setActiveTab(tab);
  }, []);

  const pinnedEntries = useMemo(() => entries.filter((e) => e.isPinned), [entries]);

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ paddingTop: contentTop }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 4 }}>
          <Text style={{ fontSize: 22, fontWeight: "700", color: fg }}>
            Journal
          </Text>
          <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {entries.length === 0
              ? "Write your first reflection"
              : `${entries.length} entr${entries.length !== 1 ? "ies" : "y"}`}
          </Text>
        </View>

        <QuickJournalInput onCreated={handleEntryCreated} />

        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 12,
            gap: 6,
            paddingVertical: 8,
          }}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <Pressable
                key={tab.id}
                onPress={() => onTabChange(tab.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 8,
                  backgroundColor: active ? activeTabBg : tabBg,
                }}
              >
                <Icon size={14} color={active ? activeTabFg : muted} strokeWidth={active ? 2.5 : 1.75} />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: active ? "700" : "500",
                    color: active ? activeTabFg : muted,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {activeTab === "story" && (
        <StoryView
          entries={entries}
          isLoading={list.isLoading}
          onRefresh={handleRefresh}
          onEntryCreated={handleEntryCreated}
        />
      )}
      {activeTab === "browse" && (
        <BrowseView
          entries={entries}
          isLoading={list.isLoading}
          search={search}
          onSearchChange={setSearch}
          moodFilter={moodFilter}
          onMoodFilterChange={setMoodFilter}
          onRefresh={handleRefresh}
          onEntryUpdated={handleEntryUpdated}
          onEntryDeleted={handleEntryDeleted}
        />
      )}
      {activeTab === "timeline" && (
        <TimelineView
          entries={entries}
          isLoading={list.isLoading}
        />
      )}
      {activeTab === "calendar" && (
        <CalendarView
          entries={entries}
          isLoading={list.isLoading}
        />
      )}
      {activeTab === "pinned" && (
        <PinnedView
          entries={pinnedEntries}
          isLoading={list.isLoading}
        />
      )}
      {activeTab === "insights" && (
        <InsightsPanel
          entries={entries}
          streak={stats.data?.streak ?? 0}
          totalEntries={stats.data?.totalEntries ?? entries.length}
          moodDistribution={stats.data?.moodDistribution ?? []}
          commonTags={stats.data?.commonTags ?? []}
          isLoading={stats.isLoading}
        />
      )}

      <BookView
        visible={bookViewOpen}
        onClose={() => setBookViewOpen(false)}
        entries={entries}
      />
    </View>
  );
}