import dayjs from "dayjs";
import {
  Activity,
  Calendar,
  ChartBar,
  Clock,
  Flame,
  Star,
  Target,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import type { TimelineEventWithDuration } from "../types";
import {
  computeDuration,
  getPrimaryUnit,
} from "../utils";

type InsightsPanelProps = {
  events: TimelineEventWithDuration[];
  onCreateClick: () => void;
};

type StatCard = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
};

const STAT_COLOR: Record<string, string> = {
  blue: "#3b82f6",
  violet: "#8b5cf6",
  green: "#22c55e",
  yellow: "#eab308",
  cyan: "#06b6d4",
  indigo: "#6366f1",
};

export function InsightsPanel({ events, onCreateClick }: InsightsPanelProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const iconBg = isDark ? "rgba(255,255,255,0.04)" : "#f3f4f6";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const now = dayjs();

  const stats = useMemo<StatCard[]>(() => {
    const total = events.length;
    const past = events.filter((e) => {
      const date = e.nextOccurrence ?? e.eventDate;
      return dayjs(date).isBefore(now);
    }).length;
    const future = events.filter((e) => {
      const date = e.nextOccurrence ?? e.eventDate;
      return dayjs(date).isAfter(now) || dayjs(date).isSame(now, "day");
    }).length;
    const pinned = events.filter((e) => e.isPinned).length;
    const thisMonth = events.filter((e) => {
      const date = e.nextOccurrence ?? e.eventDate;
      return dayjs(date).isSame(now, "month");
    }).length;
    const thisYear = events.filter((e) => {
      const date = e.nextOccurrence ?? e.eventDate;
      return dayjs(date).isSame(now, "year");
    }).length;

    return [
      { label: "Total Events", value: total, icon: ChartBar, color: STAT_COLOR.blue },
      { label: "Past Events", value: past, icon: Activity, color: STAT_COLOR.violet },
      { label: "Upcoming", value: future, icon: Clock, color: STAT_COLOR.green },
      { label: "Pinned", value: pinned, icon: Star, color: STAT_COLOR.yellow },
      { label: "This Month", value: thisMonth, icon: Calendar, color: STAT_COLOR.cyan },
      { label: "This Year", value: thisYear, icon: Target, color: STAT_COLOR.indigo },
    ];
  }, [events, now]);

  const nextEvent = useMemo(() => {
    return [...events]
      .filter((e) => {
        const date = e.nextOccurrence ?? e.eventDate;
        return dayjs(date).isAfter(now);
      })
      .sort(
        (a, b) =>
          new Date(a.nextOccurrence ?? a.eventDate).getTime() -
          new Date(b.nextOccurrence ?? b.eventDate).getTime(),
      )[0] ?? null;
  }, [events, now]);

  const longestPast = useMemo(() => {
    return [...events]
      .filter((e) => {
        const date = e.nextOccurrence ?? e.eventDate;
        return dayjs(date).isBefore(now);
      })
      .sort(
        (a, b) =>
          new Date(a.nextOccurrence ?? a.eventDate).getTime() -
          new Date(b.nextOccurrence ?? b.eventDate).getTime(),
      )[0] ?? null;
  }, [events, now]);

  const todayEvents = useMemo(() => {
    return events.filter((e) => {
      const date = e.nextOccurrence ?? e.eventDate;
      return dayjs(date).isSame(now, "day");
    });
  }, [events, now]);

  if (events.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 60,
          paddingHorizontal: 24,
        }}
      >
        <ChartBar size={48} color={mutedColor} style={{ opacity: 0.4, marginBottom: 12 }} />
        <Text style={{ fontSize: 14, color: mutedColor, marginBottom: 12, textAlign: "center" }}>
          No data to analyze yet. Create your first event!
        </Text>
        <Pressable onPress={onCreateClick} accessibilityRole="button">
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 10,
              backgroundColor: "#3b82f6",
            }}
          >
            <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
              Create Event
            </Text>
          </View>
        </Pressable>
      </View>
    );
  }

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
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {stats.map((card) => {
          const Icon = card.icon;
          return (
            <View
              key={card.label}
              style={{
                flexBasis: "48%",
                flexGrow: 1,
                backgroundColor: cardBg,
                borderRadius: 12,
                borderWidth: 1,
                borderColor,
                padding: 12,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: iconBg,
                  }}
                >
                  <Icon size={16} color={card.color} />
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    color: mutedColor,
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {card.label}
                </Text>
              </View>
              <Text style={{ fontSize: 26, fontWeight: "700", color: titleColor }}>
                {card.value}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {nextEvent ? (
          <View
            style={{
              flex: 1,
              backgroundColor: cardBg,
              borderRadius: 12,
              borderWidth: 1,
              borderColor,
              padding: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 6,
              }}
            >
              <Clock size={14} color="#22c55e" />
              <Text style={{ fontSize: 12, fontWeight: "700", color: titleColor }}>
                Next Upcoming
              </Text>
            </View>
            <Text
              numberOfLines={2}
              style={{ fontSize: 16, fontWeight: "700", color: titleColor, marginBottom: 2 }}
            >
              {nextEvent.title}
            </Text>
            <Text style={{ fontSize: 12, color: mutedColor }}>
              {dayjs(nextEvent.nextOccurrence ?? nextEvent.eventDate).format("MMM D, YYYY")}
            </Text>
            <View
              style={{
                alignSelf: "flex-start",
                marginTop: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 12,
                backgroundColor: isDark ? "rgba(34,197,94,0.18)" : "#dcfce7",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: "#22c55e" }}>
                {(() => {
                  const d = computeDuration(nextEvent.nextOccurrence ?? nextEvent.eventDate);
                  return d.totalDays > 0 ? `${d.totalDays} days away` : "Today";
                })()}
              </Text>
            </View>
          </View>
        ) : null}

        {longestPast ? (
          <View
            style={{
              flex: 1,
              backgroundColor: cardBg,
              borderRadius: 12,
              borderWidth: 1,
              borderColor,
              padding: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 6,
              }}
            >
              <Flame size={14} color="#f97316" />
              <Text style={{ fontSize: 12, fontWeight: "700", color: titleColor }}>
                Longest Running
              </Text>
            </View>
            <Text
              numberOfLines={2}
              style={{ fontSize: 16, fontWeight: "700", color: titleColor, marginBottom: 2 }}
            >
              {longestPast.title}
            </Text>
            <Text style={{ fontSize: 12, color: mutedColor }}>
              {dayjs(longestPast.nextOccurrence ?? longestPast.eventDate).format("MMM D, YYYY")}
            </Text>
            <View
              style={{
                alignSelf: "flex-start",
                marginTop: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 12,
                backgroundColor: isDark ? "rgba(249,115,22,0.18)" : "#ffedd5",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: "#f97316" }}>
                {(() => {
                  const d = computeDuration(longestPast.nextOccurrence ?? longestPast.eventDate);
                  return d.totalDays > 0 ? `${d.totalDays} days ago` : "Today";
                })()}
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      {todayEvents.length > 0 ? (
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor,
            padding: 12,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 8,
            }}
          >
            <Star size={14} color="#eab308" />
            <Text style={{ fontSize: 12, fontWeight: "700", color: titleColor }}>
              Today in Your Life
            </Text>
          </View>
          <View style={{ gap: 6 }}>
            {todayEvents.map((event) => {
              const duration = computeDuration(event.eventDate);
              const primary = getPrimaryUnit(duration);
              return (
                <View key={event.id} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 13, color: titleColor, fontWeight: "500", flex: 1 }}
                  >
                    {event.title}
                  </Text>
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                      backgroundColor: isDark ? "rgba(234,179,8,0.18)" : "#fef3c7",
                    }}
                  >
                    <Text style={{ fontSize: 11, color: "#ca8a04", fontWeight: "600" }}>
                      {primary.value} {primary.unit} {primary.label.toLowerCase()}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
