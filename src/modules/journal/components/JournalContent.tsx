import dayjs from "dayjs";
import { useRouter } from "expo-router";
import {
  BookMarked,
  CalendarDays,
  ChartColumn,
  History,
  LibraryBig,
  Pin,
  Plus,
  ScrollText,
} from "lucide-react-native";
import type { ComponentType } from "react";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";
import { StoryView } from "@/modules/timeline/components/StoryView";
import { useTimelineStory } from "@/modules/timeline/queries";
import type { StoryCardSource } from "@/modules/timeline/types";

import { ACCENT } from "../constants";
import {
  useDeleteJournalEntry,
  useJournalEntries,
  useUpdateJournalEntry,
} from "../queries";
import type {
  JournalEntry,
  JournalFilter,
  MoodFilter,
  UpdateJournalInput,
} from "../types";
import { computeStats } from "../utils";
import { BookView } from "./BookView";
import { BrowseView } from "./BrowseView";
import { CalendarView } from "./CalendarView";
import { InsightsPanel } from "./InsightsPanel";
import { PinnedView } from "./PinnedView";
import { QuickJournalInput } from "./QuickJournalInput";
import { TimelineView } from "./TimelineView";

type TabId =
  | "story"
  | "browse"
  | "timeline"
  | "calendar"
  | "pinned"
  | "insights";

const TABS: {
  id: TabId;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}[] = [
  { id: "story", label: "Story", icon: ScrollText },
  { id: "browse", label: "Browse", icon: LibraryBig },
  { id: "timeline", label: "Timeline", icon: History },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "pinned", label: "Pinned", icon: Pin },
  { id: "insights", label: "Insights", icon: ChartColumn },
];

const DATE_RANGE_DAYS: Record<string, number | null> = {
  "7": 7,
  "30": 30,
  "90": 90,
  "365": 365,
  all: null,
};

export function JournalContent() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const tabBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const activeTabBg = isDark ? "rgba(59,130,246,0.15)" : "rgba(59,130,246,0.1)";
  const { contentTop } = useChromeInsets();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabId>("browse");
  const [bookOpen, setBookOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState<MoodFilter>("all");
  const [collection, setCollection] = useState<JournalFilter>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());

  const [storyKeyword, setStoryKeyword] = useState("");
  const [storyDateRange, setStoryDateRange] = useState("30");
  const [storySources, setStorySources] = useState<StoryCardSource[]>([]);

  // One unfiltered fetch backs every tab, so switching never refetches and the
  // counts on the filter chips stay honest.
  const list = useJournalEntries({
    sortBy: "createdAt",
    sortOrder: "desc",
    limit: 200,
  });
  const update = useUpdateJournalEntry();
  const remove = useDeleteJournalEntry();

  const entries = useMemo(() => list.data ?? [], [list.data]);
  const stats = useMemo(() => computeStats(entries), [entries]);
  const pinnedEntries = useMemo(
    () => entries.filter((e) => e.isPinned),
    [entries],
  );

  const storyParams = useMemo(() => {
    if (activeTab !== "story") return null;
    const days = DATE_RANGE_DAYS[storyDateRange];
    return {
      dateFrom:
        days === null
          ? "1970-01-01"
          : dayjs().subtract(days, "day").format("YYYY-MM-DD"),
      dateTo: dayjs().format("YYYY-MM-DD"),
      sources: storySources.length > 0 ? storySources : undefined,
      keyword: storyKeyword.trim() || undefined,
    };
  }, [activeTab, storyDateRange, storySources, storyKeyword]);

  const storyQuery = useTimelineStory(storyParams);

  const withBusy = useCallback(
    async (id: string, action: () => Promise<unknown>) => {
      setBusyIds((prev) => new Set(prev).add(id));
      try {
        await action();
      } catch {
        // The list refetches on success; a failure simply leaves it unchanged.
      } finally {
        setBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [],
  );

  const patch = useCallback(
    (entry: JournalEntry, data: UpdateJournalInput) =>
      withBusy(entry.id, () => update.mutateAsync({ id: entry.id, data })),
    [update, withBusy],
  );

  const handleTogglePin = useCallback(
    (entry: JournalEntry) => patch(entry, { isPinned: !entry.isPinned }),
    [patch],
  );

  const handleTogglePrivate = useCallback(
    (entry: JournalEntry) => patch(entry, { isPrivate: !entry.isPrivate }),
    [patch],
  );

  const handleDelete = useCallback(
    (entry: JournalEntry) =>
      withBusy(entry.id, () => remove.mutateAsync(entry.id)),
    [remove, withBusy],
  );

  const openNewEntry = useCallback(() => router.push("/journal/new"), [router]);

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ paddingTop: contentTop }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingTop: 4,
            paddingBottom: 6,
          }}
        >
          <View>
            <Text style={{ fontSize: 22, fontWeight: "700", color: fg }}>
              Journal
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {entries.length === 0
                ? "Write your first reflection"
                : `${entries.length} ${entries.length === 1 ? "entry" : "entries"} · ${stats.streak}d streak`}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open reader"
              onPress={() => setBookOpen(true)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: tabBg,
              }}
            >
              <BookMarked size={16} color={muted} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="New entry"
              onPress={openNewEntry}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
              }}
            >
              <Plus size={16} color={ACCENT} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: ACCENT }}>
                New
              </Text>
            </Pressable>
          </View>
        </View>

        <QuickJournalInput />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{
            paddingHorizontal: 12,
            gap: 6,
            paddingVertical: 8,
          }}
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                onPress={() => setActiveTab(id)}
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
                <Icon
                  size={14}
                  color={active ? ACCENT : muted}
                  strokeWidth={active ? 2.5 : 1.75}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: active ? "700" : "500",
                    color: active ? ACCENT : muted,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Book View"
            onPress={() => setBookOpen(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
              backgroundColor: tabBg,
            }}
          >
            <BookMarked size={14} color={muted} strokeWidth={1.75} />
            <Text style={{ fontSize: 13, fontWeight: "500", color: muted }}>
              Book View
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {activeTab === "story" ? (
        <StoryView
          days={storyQuery.data ?? []}
          loading={storyQuery.isLoading}
          keyword={storyKeyword}
          setKeyword={setStoryKeyword}
          dateRange={storyDateRange}
          setDateRange={setStoryDateRange}
          selectedSources={storySources}
          setSelectedSources={setStorySources}
          onCreateClick={openNewEntry}
        />
      ) : null}

      {activeTab === "browse" ? (
        <BrowseView
          entries={entries}
          stats={stats}
          isLoading={list.isLoading}
          isRefreshing={list.isFetching}
          search={search}
          onSearchChange={setSearch}
          moodFilter={moodFilter}
          onMoodFilterChange={setMoodFilter}
          collection={collection}
          onCollectionChange={(next) => {
            setCollection(next);
            setSelectedTag(null);
          }}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          onRefresh={() => list.refetch()}
          onTogglePin={handleTogglePin}
          onTogglePrivate={handleTogglePrivate}
          onDelete={handleDelete}
          busyIds={busyIds}
        />
      ) : null}

      {activeTab === "timeline" ? <TimelineView entries={entries} /> : null}

      {activeTab === "calendar" ? (
        <CalendarView
          entries={entries}
          onTogglePin={handleTogglePin}
          onTogglePrivate={handleTogglePrivate}
          onDelete={handleDelete}
          busyIds={busyIds}
        />
      ) : null}

      {activeTab === "pinned" ? (
        <PinnedView
          entries={pinnedEntries}
          onTogglePin={handleTogglePin}
          onTogglePrivate={handleTogglePrivate}
          onDelete={handleDelete}
          busyIds={busyIds}
        />
      ) : null}

      {activeTab === "insights" ? (
        <InsightsPanel stats={stats} onCreatePress={openNewEntry} />
      ) : null}

      {/* Mounted only while open so the reader's coverage fetch stays lazy. */}
      {bookOpen ? (
        <BookView visible onClose={() => setBookOpen(false)} />
      ) : null}
    </View>
  );
}
