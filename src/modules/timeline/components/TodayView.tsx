import dayjs from "dayjs";
import { useMemo } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";

import type { TimelineEventWithDuration } from "../types";
import { formatDuration } from "../utils";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { ActivityCard } from "./ActivityCard";

type TodayViewProps = {
  events: TimelineEventWithDuration[];
  onEdit: (event: TimelineEventWithDuration) => void;
  onDeleted: (id: string) => void;
  deletingIds?: Set<string>;
  onDeleteStart?: (id: string) => void;
};

export function TodayView({
  events,
  onEdit,
  onDeleted,
  deletingIds,
  onDeleteStart,
}: TodayViewProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const summaryBg = isDark ? "rgba(255,255,255,0.04)" : "#f9fafb";
  const summaryValue = isDark ? "#ffffff" : "#111827";
  const summaryMuted = isDark ? "#9ca3af" : "#6b7280";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const emptyBg = isDark ? "#14141f" : "#ffffff";
  const emptyBorder = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";

  const todayStr = dayjs().format("YYYY-MM-DD");

  const todayEvents = useMemo(
    () =>
      events
        .filter((e) => dayjs(e.eventDate).format("YYYY-MM-DD") === todayStr)
        .sort((a, b) => {
          const aTime = a.startTime ?? dayjs(a.eventDate).format("HH:mm");
          const bTime = b.startTime ?? dayjs(b.eventDate).format("HH:mm");
          return aTime.localeCompare(bTime);
        }),
    [events, todayStr],
  );

  const stats = useMemo(() => {
    let trackedMinutes = 0;
    const categoryCount: Record<string, number> = {};
    for (const e of todayEvents) {
      if (e.durationMinutes) trackedMinutes += e.durationMinutes;
      categoryCount[e.category] = (categoryCount[e.category] ?? 0) + 1;
    }
    const topCategories = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    return { total: todayEvents.length, trackedMinutes, topCategories };
  }, [todayEvents]);

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 16,
        gap: 12,
      }}
      showsVerticalScrollIndicator={false}
      {...scroll}
    >
      {todayEvents.length > 0 ? (
        <View
          style={{
            backgroundColor: summaryBg,
            borderRadius: 12,
            padding: 12,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "space-around",
          }}
        >
          <StatBlock
            value={String(stats.total)}
            label="Activities"
            valueColor={summaryValue}
            labelColor={summaryMuted}
          />
          <StatBlock
            value={
              stats.trackedMinutes > 0 ? formatDuration(stats.trackedMinutes) : "—"
            }
            label="Tracked"
            valueColor={summaryValue}
            labelColor={summaryMuted}
          />
          {stats.topCategories.map(([cat, count]) => (
            <StatBlock
              key={cat}
              value={String(count)}
              label={cat}
              valueColor={summaryValue}
              labelColor={summaryMuted}
            />
          ))}
        </View>
      ) : null}

      {todayEvents.length === 0 ? (
        <View
          style={{
            backgroundColor: emptyBg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: emptyBorder,
            paddingVertical: 32,
            paddingHorizontal: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 14, color: mutedColor }}>
            No activities logged today. Start tracking above!
          </Text>
        </View>
      ) : (
        todayEvents.map((event) => (
          <ActivityCard
            key={event.id}
            event={event}
            onEdit={() => onEdit(event)}
            onDeleted={onDeleted}
            deleting={deletingIds?.has(event.id)}
            onDeleteStart={onDeleteStart}
          />
        ))
      )}

      <Text
        style={{
          fontSize: 11,
          color: mutedColor,
          textAlign: "center",
          marginTop: 8,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {titleColor ? "" : ""}End of today
      </Text>
    </ScrollView>
  );
}

function StatBlock({
  value,
  label,
  valueColor,
  labelColor,
}: {
  value: string;
  label: string;
  valueColor: string;
  labelColor: string;
}) {
  return (
    <View style={{ alignItems: "center", minWidth: 60 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: valueColor,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontSize: 11,
          color: labelColor,
          textTransform: "capitalize",
        }}
      >
        {label}
      </Text>
    </View>
  );
}
