import dayjs from "dayjs";
import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { MOOD_EMOJIS } from "../constants";
import type { JournalEntry } from "../types";
import {
  entryDate,
  formatDate,
  isBackdated,
  moodColor,
  stripMarkdown,
} from "../utils";

type Props = {
  entries: JournalEntry[];
};

type MonthGroup = { key: string; label: string; entries: JournalEntry[] };

export function TimelineView({ entries }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const badgeBg = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  const groups = useMemo(() => {
    const map = new Map<string, MonthGroup>();
    for (const entry of entries) {
      const date = dayjs(entryDate(entry));
      const key = date.format("YYYY-MM");
      const group = map.get(key);
      if (group) group.entries.push(entry);
      else
        map.set(key, {
          key,
          label: date.format("MMMM YYYY"),
          entries: [entry],
        });
    }
    return Array.from(map.values())
      .sort((a, b) => b.key.localeCompare(a.key))
      .map((group) => ({
        ...group,
        entries: [...group.entries].sort(
          (a, b) => entryDate(b).getTime() - entryDate(a).getTime(),
        ),
      }));
  }, [entries]);

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingBottom: contentBottom + 24 }}
    >
      {groups.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60 }}>
          <CalendarDays size={40} color={muted} style={{ opacity: 0.4 }} />
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: fg,
              marginTop: 12,
              textAlign: "center",
            }}
          >
            No entries yet
          </Text>
        </View>
      ) : (
        groups.map((group) => (
          <View key={group.key} style={{ marginBottom: 22 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "700", color: fg }}>
                {group.label}
              </Text>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 999,
                  backgroundColor: badgeBg,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "600", color: muted }}>
                  {group.entries.length}{" "}
                  {group.entries.length === 1 ? "entry" : "entries"}
                </Text>
              </View>
            </View>

            <View
              style={{
                marginLeft: 5,
                borderLeftWidth: 2,
                borderLeftColor: border,
                paddingLeft: 16,
                gap: 8,
              }}
            >
              {group.entries.map((entry) => (
                <View key={entry.id}>
                  {/* Dot sits on the rail, tinted by the entry's mood. */}
                  <View
                    style={{
                      position: "absolute",
                      left: -22,
                      top: 14,
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: moodColor(entry.mood),
                    }}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open entry ${entry.title}`}
                    onPress={() => router.push(`/journal/${entry.id}`)}
                    style={({ pressed }) => ({
                      backgroundColor: cardBg,
                      borderWidth: 1,
                      borderColor: border,
                      borderRadius: 10,
                      padding: 10,
                      opacity: pressed ? 0.85 : 1,
                    })}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {entry.mood ? (
                        <Text style={{ fontSize: 13 }}>
                          {MOOD_EMOJIS[entry.mood]}
                        </Text>
                      ) : null}
                      <Text
                        numberOfLines={1}
                        style={{
                          flex: 1,
                          fontSize: 13,
                          fontWeight: "700",
                          color: fg,
                        }}
                      >
                        {entry.title}
                      </Text>
                      <Text style={{ fontSize: 11, color: muted }}>
                        {formatDate(entryDate(entry))}
                      </Text>
                    </View>
                    {entry.content ? (
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 12, color: muted, marginTop: 3 }}
                      >
                        {stripMarkdown(entry.content)}
                      </Text>
                    ) : null}
                    {isBackdated(entry) ? (
                      <Text
                        style={{
                          fontSize: 10,
                          color: muted,
                          marginTop: 4,
                          fontStyle: "italic",
                        }}
                      >
                        Written {formatDate(entry.createdAt)}
                      </Text>
                    ) : null}
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}
