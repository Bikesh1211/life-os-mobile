import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
} from "../constants";
import type { TimelineEventWithDuration } from "../types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type CalendarViewProps = {
  events: TimelineEventWithDuration[];
};

export function CalendarView({ events }: CalendarViewProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const todayBlue = isDark ? "#60a5fa" : "#2563eb";
  const todayBg = isDark ? "rgba(59,130,246,0.18)" : "#dbeafe";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [currentMonth, setCurrentMonth] = useState(() =>
    dayjs().startOf("month"),
  );
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(
    dayjs().format("YYYY-MM-DD"),
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, TimelineEventWithDuration[]>();
    for (const event of events) {
      const key = dayjs(event.eventDate).format("YYYY-MM-DD");
      const existing = map.get(key) ?? [];
      existing.push(event);
      map.set(key, existing);
    }
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const start = currentMonth.startOf("month");
    const end = currentMonth.endOf("month");
    const startDay = start.day();
    const days: (dayjs.Dayjs | null)[] = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    let d = start;
    while (d.isBefore(end) || d.isSame(end, "day")) {
      days.push(d);
      d = d.add(1, "day");
    }
    return days;
  }, [currentMonth]);

  const selectedEvents = eventsByDate.get(selectedDateStr ?? "") ?? [];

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
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <Pressable accessibilityLabel="Previous month" onPress={() => setCurrentMonth((m) => m.subtract(1, "month"))} hitSlop={8}>
            <ChevronLeft size={20} color={subtleIcon} />
          </Pressable>
          <Text style={{ fontSize: 14, fontWeight: "700", color: titleColor }}>
            {currentMonth.format("MMMM YYYY")}
          </Text>
          <Pressable accessibilityLabel="Next month" onPress={() => setCurrentMonth((m) => m.add(1, "month"))} hitSlop={8}>
            <ChevronRight size={20} color={subtleIcon} />
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: "row",
            paddingBottom: 8,
          }}
        >
          {WEEKDAYS.map((day) => (
            <View key={day} style={{ flex: 1, alignItems: "center" }}>
              <Text style={{ fontSize: 11, color: mutedColor, fontWeight: "500" }}>
                {day}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
          }}
        >
          {calendarDays.map((d, idx) => {
            if (!d) {
              return <View key={`empty-${idx}`} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
            }
            const dateKey = d.format("YYYY-MM-DD");
            const dayEvents = eventsByDate.get(dateKey);
            const hasEvents = !!dayEvents && dayEvents.length > 0;
            const isToday = dayjs().isSame(d, "day");
            const isSelected = selectedDateStr === dateKey;

            return (
              <Pressable
                key={dateKey}
                accessibilityLabel={`${d.format("MMMM D")}${hasEvents ? `, ${dayEvents!.length} events` : ""}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedDateStr(dateKey)}
                style={{
                  width: `${100 / 7}%`,
                  aspectRatio: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 8,
                  backgroundColor: isSelected
                    ? todayBg
                    : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: isToday ? "700" : "400",
                    color: isToday ? todayBlue : titleColor,
                  }}
                >
                  {d.date()}
                </Text>
                {hasEvents ? (
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 2,
                      marginTop: 2,
                      height: 4,
                    }}
                  >
                    {dayEvents!.slice(0, 4).map((ev) => (
                      <View
                        key={ev.id}
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor:
                            ev.color ?? CATEGORY_COLORS[ev.category],
                        }}
                      />
                    ))}
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor,
          padding: 12,
        }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: "700",
            color: titleColor,
            marginBottom: 8,
          }}
        >
          {selectedDateStr
            ? `Events on ${dayjs(selectedDateStr).format("MMMM D, YYYY")}`
            : "Pick a date"}
        </Text>
        {selectedEvents.length === 0 ? (
          <Text style={{ fontSize: 13, color: mutedColor, textAlign: "center", paddingVertical: 12 }}>
            No events on this day
          </Text>
        ) : (
          selectedEvents.map((event) => {
            const I = CATEGORY_ICONS[event.category];
            const accent = event.color ?? CATEGORY_COLORS[event.category];
            return (
              <View
                key={event.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isDark ? `${accent}33` : `${accent}22`,
                  }}
                >
                  <I size={14} color={accent} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 13, fontWeight: "600", color: titleColor }}
                  >
                    {event.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 11, color: mutedColor }}
                  >
                    {event.description ?? event.category}
                  </Text>
                </View>
                <View
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4,
                    backgroundColor: isDark
                      ? `${accent}33`
                      : `${accent}22`,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: "600", color: accent }}>
                    {event.importance}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}
