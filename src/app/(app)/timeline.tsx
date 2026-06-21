import { Plus } from "lucide-react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  TIMELINE_DEFAULT_TAB,
  TIMELINE_TABS,
  TimelineTabSchema,
} from "@/modules/timeline/types";
import type {
  StoryCardSource,
  TimelineEventWithDuration,
  TimelineTabId,
} from "@/modules/timeline/types";

import { CalendarView } from "@/modules/timeline/components/CalendarView";
import { CardsView } from "@/modules/timeline/components/CardsView";
import {
  EventCreateSheet,
  EventEditSheet,
} from "@/modules/timeline/components/EventSheets";
import { InsightsPanel } from "@/modules/timeline/components/InsightsPanel";
import { PinnedView } from "@/modules/timeline/components/PinnedView";
import { QuickAdd } from "@/modules/timeline/components/QuickAdd";
import { StoryView } from "@/modules/timeline/components/StoryView";
import { TabStrip } from "@/modules/timeline/components/TabStrip";
import { TimelineView } from "@/modules/timeline/components/TimelineView";
import { TodayView } from "@/modules/timeline/components/TodayView";
import {
  useDeleteTimelineEvent,
  useTimelineEvents,
  useTimelineStory,
} from "@/modules/timeline/queries";
import dayjs from "dayjs";

const DATE_RANGE_DAYS: Record<string, number | null> = {
  "7": 7,
  "30": 30,
  "90": 90,
  "365": 365,
  all: null,
};

export default function Timeline() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const rawTab = params.tab ?? TIMELINE_DEFAULT_TAB;
  const activeTab: TimelineTabId = TimelineTabSchema.safeParse(rawTab).success
    ? (rawTab as TimelineTabId)
    : TIMELINE_DEFAULT_TAB;

  const setActiveTab = useCallback(
    (id: TimelineTabId) => {
      router.setParams(id === TIMELINE_DEFAULT_TAB ? {} : { tab: id });
    },
    [router],
  );

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const insets = useSafeAreaInsets();

  const eventsQuery = useTimelineEvents();
  const events: TimelineEventWithDuration[] = useMemo(
    () => eventsQuery.data ?? [],
    [eventsQuery.data],
  );

  const deleteMutation = useDeleteTimelineEvent();
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [editingEvent, setEditingEvent] =
    useState<TimelineEventWithDuration | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [storyKeyword, setStoryKeyword] = useState("");
  const [storyDateRange, setStoryDateRange] = useState("30");
  const [storySources, setStorySources] = useState<StoryCardSource[]>([]);

  const storyQueryParams = useMemo(() => {
    if (activeTab !== "story") return null;
    const days = DATE_RANGE_DAYS[storyDateRange];
    const dateTo = dayjs().format("YYYY-MM-DD");
    const dateFrom =
      days === null
        ? "1970-01-01"
        : dayjs().subtract(days, "day").format("YYYY-MM-DD");
    return {
      dateFrom,
      dateTo,
      sources: storySources.length > 0 ? storySources : undefined,
      keyword: storyKeyword.trim() || undefined,
    };
  }, [activeTab, storyDateRange, storySources, storyKeyword]);

  const storyQuery = useTimelineStory(storyQueryParams);

  const handleEdit = useCallback((event: TimelineEventWithDuration) => {
    setEditingEvent(event);
  }, []);

  const handleDeleted = useCallback(
    (id: string) => {
      setDeletingIds((s) => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
      deleteMutation.mutate(id);
    },
    [deleteMutation],
  );

  const handleDeleteStart = useCallback((id: string) => {
    setDeletingIds((s) => new Set(s).add(id));
  }, []);

  const refresh = useCallback(() => {
    if (activeTab === "story") {
      storyQuery.refetch();
    } else {
      eventsQuery.refetch();
    }
  }, [activeTab, storyQuery, eventsQuery]);

  const refreshing =
    activeTab === "story" ? storyQuery.isFetching : eventsQuery.isFetching;
  const initialLoading =
    activeTab === "story" ? storyQuery.isLoading : eventsQuery.isLoading;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: bg }}>
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 16,
            paddingBottom: 4,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text style={{ fontSize: 22, fontWeight: "700", color: titleColor }}>
              Life Timeline
            </Text>
            <Text style={{ fontSize: 12, color: mutedColor, marginTop: 2 }}>
              {events.length === 0
                ? "Start your first entry"
                : `${events.length} event${events.length !== 1 ? "s" : ""}`}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New event"
            onPress={() => setCreateOpen(true)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Plus size={16} color={isDark ? "#60a5fa" : "#2563eb"} />
            <Text style={{ fontSize: 13, fontWeight: "700", color: isDark ? "#60a5fa" : "#2563eb" }}>
              New
            </Text>
          </Pressable>
        </View>

        <QuickAdd onCreated={() => eventsQuery.refetch()} />

        <TabStrip
          tabs={TIMELINE_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {initialLoading ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="small" color="#3b82f6" />
          </View>
        ) : (
          <ActiveTabContent
            activeTab={activeTab}
            events={events}
            onEdit={handleEdit}
            onDeleted={handleDeleted}
            deletingIds={deletingIds}
            onDeleteStart={handleDeleteStart}
            storyProps={{
              days: storyQuery.data ?? [],
              loading: storyQuery.isFetching,
              keyword: storyKeyword,
              setKeyword: setStoryKeyword,
              dateRange: storyDateRange,
              setDateRange: setStoryDateRange,
              selectedSources: storySources,
              setSelectedSources: setStorySources,
              onCreateClick: () => setCreateOpen(true),
            }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor="#3b82f6"
              />
            }
          />
        )}
      </View>

      <EventCreateSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <EventEditSheet
        visible={editingEvent !== null}
        onClose={() => setEditingEvent(null)}
        event={editingEvent}
      />
    </>
  );
}

function ActiveTabContent({
  activeTab,
  events,
  onEdit,
  onDeleted,
  deletingIds,
  onDeleteStart,
  storyProps,
  refreshControl,
}: {
  activeTab: TimelineTabId;
  events: TimelineEventWithDuration[];
  onEdit: (event: TimelineEventWithDuration) => void;
  onDeleted: (id: string) => void;
  deletingIds: Set<string>;
  onDeleteStart: (id: string) => void;
  storyProps: React.ComponentProps<typeof StoryView>;
  refreshControl: React.ReactElement;
}) {
  switch (activeTab) {
    case "today":
      return (
        <TodayView
          events={events}
          onEdit={onEdit}
          onDeleted={onDeleted}
          deletingIds={deletingIds}
          onDeleteStart={onDeleteStart}
        />
      );
    case "cards":
      return (
        <CardsView
          events={events}
          onEdit={onEdit}
          onDeleted={onDeleted}
          deletingIds={deletingIds}
          onDeleteStart={onDeleteStart}
        />
      );
    case "timeline":
      return <TimelineView events={events} />;
    case "calendar":
      return <CalendarView events={events} />;
    case "pinned":
      return (
        <PinnedView
          events={events}
          onEdit={onEdit}
          onDeleted={onDeleted}
          deletingIds={deletingIds}
          onDeleteStart={onDeleteStart}
        />
      );
    case "insights":
      return <InsightsPanel events={events} onCreateClick={() => {}} />;
    case "story":
      return (
        <View style={{ flex: 1 }} {...{ refreshControl }}>
          <StoryView {...storyProps} />
        </View>
      );
    default:
      return null;
  }
}
