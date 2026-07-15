import { useMemo, useState } from "react";
import { Dimensions, ScrollView, Text, useColorScheme, View } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { useRouter } from "expo-router";

import { useChromeInsets } from "@/constants/chrome";

import { JournalRow } from "./JournalRow";
import type { JournalEntry } from "../types";

type Props = {
  entries: JournalEntry[];
  isLoading: boolean;
};

export function CalendarView({ entries }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();
  const screenWidth = Dimensions.get("window").width;

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const markedDates = useMemo(() => {
    const marks: Record<string, { marked: boolean; dotColor: string; selected?: boolean; selectedColor?: string }> = {};
    for (const entry of entries) {
      const dateStr = new Date(entry.createdAt).toISOString().slice(0, 10);
      if (!marks[dateStr]) {
        marks[dateStr] = { marked: true, dotColor: "#3b82f6" };
      }
    }
    if (selectedDate && marks[selectedDate]) {
      marks[selectedDate] = { ...marks[selectedDate], selected: true, selectedColor: "#3b82f6" };
    }
    return marks;
  }, [entries, selectedDate]);

  const entriesForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return entries.filter((e) => new Date(e.createdAt).toISOString().slice(0, 10) === selectedDate);
  }, [entries, selectedDate]);

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: contentBottom + 24 }}
    >
      <Calendar
        markedDates={markedDates}
        onDayPress={(day: DateData) => {
          setSelectedDate((prev) => (prev === day.dateString ? null : day.dateString));
        }}
        theme={{
          backgroundColor: bg,
          calendarBackground: bg,
          textSectionTitleColor: muted,
          selectedDayBackgroundColor: "#3b82f6",
          todayTextColor: "#3b82f6",
          dayTextColor: fg,
          textDisabledColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)",
          dotColor: "#3b82f6",
          arrowColor: "#3b82f6",
          monthTextColor: fg,
          textMonthFontWeight: "700",
          textDayFontSize: 14,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 12,
        }}
        style={{
          borderBottomWidth: 1,
          borderBottomColor: border,
        }}
      />

      {selectedDate && (
        <View style={{ padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: fg, marginBottom: 4 }}>
            {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
          {entriesForSelectedDate.length === 0 ? (
            <Text style={{ fontSize: 13, color: muted, textAlign: "center", paddingVertical: 20 }}>
              No entries for this date
            </Text>
          ) : (
            entriesForSelectedDate.map((entry) => (
              <JournalRow
                key={entry.id}
                entry={entry}
                onPress={() => router.push(`/journal/${entry.id}`)}
                onDeleted={() => {}}
              />
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}