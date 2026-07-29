import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";

import { useChromeInsets } from "@/constants/chrome";

import { ACCENT } from "../constants";
import type { JournalEntry } from "../types";
import { entryDateKey, formatLongDate, moodColor } from "../utils";
import { JournalRow } from "./JournalRow";

type Props = {
  entries: JournalEntry[];
  onTogglePin: (entry: JournalEntry) => void;
  onTogglePrivate: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
  busyIds: Set<string>;
};

type DayMarking = {
  dots?: { key: string; color: string }[];
  selected?: boolean;
  selectedColor?: string;
};

export function CalendarView({
  entries,
  onTogglePin,
  onTogglePrivate,
  onDelete,
  busyIds,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const byDate = useMemo(() => {
    const map = new Map<string, JournalEntry[]>();
    for (const entry of entries) {
      const key = entryDateKey(entry);
      const existing = map.get(key);
      if (existing) existing.push(entry);
      else map.set(key, [entry]);
    }
    return map;
  }, [entries]);

  const markedDates = useMemo(() => {
    const marks: Record<string, DayMarking> = {};
    for (const [date, dayEntries] of byDate) {
      // The web shows up to four mood-tinted dots per day.
      marks[date] = {
        dots: dayEntries.slice(0, 4).map((entry) => ({
          key: entry.id,
          color: moodColor(entry.mood),
        })),
      };
    }
    if (selectedDate) {
      marks[selectedDate] = {
        ...(marks[selectedDate] ?? {}),
        selected: true,
        selectedColor: ACCENT,
      };
    }
    return marks;
  }, [byDate, selectedDate]);

  const dayEntries = selectedDate ? (byDate.get(selectedDate) ?? []) : [];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: contentBottom + 24 }}>
      <Calendar
        markingType="multi-dot"
        markedDates={markedDates}
        onDayPress={(day: DateData) =>
          setSelectedDate((prev) =>
            prev === day.dateString ? null : day.dateString,
          )
        }
        theme={{
          backgroundColor: bg,
          calendarBackground: bg,
          textSectionTitleColor: muted,
          selectedDayBackgroundColor: ACCENT,
          todayTextColor: ACCENT,
          dayTextColor: fg,
          textDisabledColor: isDark
            ? "rgba(255,255,255,0.15)"
            : "rgba(0,0,0,0.15)",
          arrowColor: ACCENT,
          monthTextColor: fg,
          textMonthFontWeight: "700",
          textDayFontSize: 14,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 12,
        }}
        style={{ borderBottomWidth: 1, borderBottomColor: border }}
      />

      {selectedDate ? (
        <View style={{ padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
            {formatLongDate(`${selectedDate}T00:00:00`)}
          </Text>
          {dayEntries.length === 0 ? (
            <Text
              style={{
                fontSize: 13,
                color: muted,
                textAlign: "center",
                paddingVertical: 20,
              }}
            >
              No entries on this day
            </Text>
          ) : (
            dayEntries.map((entry) => (
              <JournalRow
                key={entry.id}
                entry={entry}
                busy={busyIds.has(entry.id)}
                onPress={() => router.push(`/journal/${entry.id}`)}
                onTogglePin={onTogglePin}
                onTogglePrivate={onTogglePrivate}
                onDelete={onDelete}
              />
            ))
          )}
        </View>
      ) : (
        <Text
          style={{
            fontSize: 13,
            color: muted,
            textAlign: "center",
            paddingVertical: 28,
          }}
        >
          Pick a day to see what you wrote.
        </Text>
      )}
    </ScrollView>
  );
}
