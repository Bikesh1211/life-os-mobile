import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { stripMarkdown, timeAgo } from "../utils";
import type { JournalEntry } from "../types";

type Props = {
  entries: JournalEntry[];
  isLoading: boolean;
};

type Grouped = { year: number; month: number; label: string; entries: JournalEntry[] };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function TimelineView({ entries }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = "#3b82f6";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  const groups = useMemo(() => {
    const map = new Map<string, Grouped>();
    for (const entry of entries) {
      const d = new Date(entry.createdAt);
      const year = d.getFullYear();
      const month = d.getMonth();
      const key = `${year}-${month}`;
      if (!map.has(key)) {
        map.set(key, {
          year,
          month,
          label: `${MONTHS[month]} ${year}`,
          entries: [],
        });
      }
      map.get(key)!.entries.push(entry);
    }
    return Array.from(map.values()).sort((a, b) => b.year - a.year || b.month - a.month);
  }, [entries]);

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 24,
      }}
    >
      {groups.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60 }}>
          <CalendarDays size={40} color={muted} style={{ opacity: 0.4 }} />
          <Text style={{ fontSize: 15, fontWeight: "600", color: fg, marginTop: 12, textAlign: "center" }}>
            No entries yet
          </Text>
        </View>
      ) : (
        groups.map((group) => (
          <View key={`${group.year}-${group.month}`} style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: fg, marginBottom: 8 }}>
              {group.label}
            </Text>
            <View style={{ marginLeft: 8, borderLeftWidth: 2, borderLeftColor: border, paddingLeft: 12, gap: 6 }}>
              {group.entries.map((entry) => (
                <Pressable
                  key={entry.id}
                  onPress={() => router.push(`/journal/${entry.id}`)}
                  style={({ pressed }) => ({
                    paddingVertical: 8,
                    paddingHorizontal: 10,
                    borderRadius: 8,
                    backgroundColor: pressed ? (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)") : "transparent",
                  })}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: accent }} />
                    <Text style={{ flex: 1, fontSize: 13, fontWeight: "600", color: fg }}>{entry.title}</Text>
                    <Text style={{ fontSize: 11, color: muted }}>{timeAgo(entry.createdAt)}</Text>
                  </View>
                  {entry.content && (
                    <Text numberOfLines={1} style={{ fontSize: 12, color: muted, marginTop: 2, marginLeft: 14 }}>
                      {stripMarkdown(entry.content)}
                    </Text>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}