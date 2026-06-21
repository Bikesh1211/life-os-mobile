import dayjs from "dayjs";
import { useMemo } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";

import { Star } from "lucide-react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
} from "../constants";
import type { TimelineEventWithDuration } from "../types";
import {
  computeDuration,
  getPrimaryUnit,
} from "../utils";

type TimelineViewProps = {
  events: TimelineEventWithDuration[];
};

function TimelineEntry({
  event,
  side,
}: {
  event: TimelineEventWithDuration;
  side: "left" | "right";
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";

  const effectiveDate = event.nextOccurrence ?? event.eventDate;
  const duration = computeDuration(effectiveDate);
  const primary = getPrimaryUnit(duration);
  const CategoryIcon = CATEGORY_ICONS[event.category];
  const accentColor = CATEGORY_COLORS[event.category];
  const dateStr = dayjs(event.eventDate).format("MMM D, YYYY");

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
      }}
    >
      <View style={{ flex: 1, paddingRight: side === "left" ? 16 : 8 }}>
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 10,
            borderWidth: 1,
            borderColor,
            borderLeftWidth: side === "left" ? 3 : 1,
            borderRightWidth: side === "right" ? 3 : 1,
            borderLeftColor: side === "left" ? accentColor : borderColor,
            borderRightColor: side === "right" ? accentColor : borderColor,
            padding: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 4,
            }}
          >
            <CategoryIcon size={14} color={accentColor} />
            <Text
              numberOfLines={1}
              style={{ fontSize: 13, fontWeight: "700", color: titleColor, flexShrink: 1 }}
            >
              {event.title}
            </Text>
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: isDark ? `${accentColor}33` : `${accentColor}22`,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "600", color: accentColor }}>
                {event.category}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: mutedColor, marginBottom: 2 }}>
            {dateStr}
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: titleColor,
            }}
          >
            {primary.value} {primary.unit} {primary.label.toLowerCase()}
          </Text>
          {event.description ? (
            <Text
              numberOfLines={1}
              style={{ fontSize: 11, color: mutedColor, marginTop: 4 }}
            >
              {event.description}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={{ width: 12 }} />
      <View style={{ flex: 1, paddingLeft: side === "right" ? 16 : 8 }} />
    </View>
  );
}

export function TimelineView({ events }: TimelineViewProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const now = dayjs();

  const { pastEvents, futureEvents, todayEvents } = useMemo(() => {
    const past: TimelineEventWithDuration[] = [];
    const future: TimelineEventWithDuration[] = [];
    const today: TimelineEventWithDuration[] = [];
    for (const event of events) {
      const date = event.nextOccurrence ?? event.eventDate;
      const d = dayjs(date);
      if (d.isSame(now, "day")) today.push(event);
      else if (d.isBefore(now)) past.push(event);
      else future.push(event);
    }
    past.sort(
      (a, b) =>
        new Date(b.nextOccurrence ?? b.eventDate).getTime() -
        new Date(a.nextOccurrence ?? a.eventDate).getTime(),
    );
    future.sort(
      (a, b) =>
        new Date(a.nextOccurrence ?? a.eventDate).getTime() -
        new Date(b.nextOccurrence ?? b.eventDate).getTime(),
    );
    return { pastEvents: past, futureEvents: future, todayEvents: today };
  }, [events, now]);

  if (events.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 60,
        }}
      >
        <Star size={48} color={mutedColor} style={{ opacity: 0.4, marginBottom: 12 }} />
        <Text style={{ fontSize: 14, color: mutedColor }}>
          No events to display on the timeline.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ paddingVertical: 24, paddingBottom: contentBottom + 16 }}
      showsVerticalScrollIndicator={false}
      {...scroll}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "50%",
          width: 1,
          backgroundColor: isDark
            ? "rgba(255,255,255,0.08)"
            : "rgba(0,0,0,0.08)",
        }}
      />

      <View style={{ alignItems: "center", marginBottom: 16 }}>
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 16,
            backgroundColor: "#3b82f6",
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            Today
          </Text>
          <Text style={{ fontSize: 10, color: "#ffffff", opacity: 0.85 }}>
            {now.format("MMM D, YYYY")}
          </Text>
          {todayEvents.length > 0 ? (
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#ffffff",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              {todayEvents.length} event{todayEvents.length !== 1 ? "s" : ""} today
            </Text>
          ) : null}
        </View>
      </View>

      <View style={{ gap: 20 }}>
        {futureEvents.map((event) => (
          <TimelineEntry key={event.id} event={event} side="right" />
        ))}
      </View>

      {pastEvents.length > 0 && futureEvents.length > 0 ? (
        <View style={{ alignItems: "center", marginVertical: 16 }}>
          <View
            style={{
              width: "40%",
              height: 1,
              backgroundColor: isDark
                ? "rgba(255,255,255,0.06)"
                : "rgba(0,0,0,0.06)",
            }}
          />
        </View>
      ) : null}

      <View style={{ gap: 20 }}>
        {pastEvents.map((event) => (
          <TimelineEntry key={event.id} event={event} side="left" />
        ))}
      </View>
    </ScrollView>
  );
}
