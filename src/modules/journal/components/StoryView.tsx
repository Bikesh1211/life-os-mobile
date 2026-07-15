import { useRouter } from "expo-router";
import { Feather, Plus } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { formatDate, stripMarkdown, timeAgo } from "../utils";
import type { JournalEntry } from "../types";

type Props = {
  entries: JournalEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  onEntryCreated: (entry: JournalEntry) => void;
};

export function StoryView({ entries, isLoading }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = "#3b82f6";
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  const recentEntries = useMemo(() => entries.slice(0, 20), [entries]);

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 24,
        gap: 4,
      }}
    >
      {recentEntries.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60, gap: 12 }}>
          <Feather size={40} color={muted} style={{ opacity: 0.4 }} />
          <Text style={{ fontSize: 15, fontWeight: "600", color: fg, textAlign: "center" }}>
            Start your story
          </Text>
          <Text style={{ fontSize: 13, color: muted, textAlign: "center", maxWidth: 260 }}>
            Each entry is a page in your life story. Write something today.
          </Text>
        </View>
      ) : (
        recentEntries.map((entry, idx) => {
          const isFirst = idx === 0;
          const prevDate = idx > 0 ? recentEntries[idx - 1].createdAt : null;
          const currDate = entry.createdAt;
          const showDateMarker =
            isFirst ||
            !prevDate ||
            new Date(currDate).toDateString() !== new Date(prevDate).toDateString();

          return (
            <View key={entry.id}>
              {showDateMarker && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12, marginBottom: 6 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent }} />
                  <Text style={{ fontSize: 11, fontWeight: "700", color: muted, textTransform: "uppercase", letterSpacing: 0.5 }}>
                    {isFirst ? "Today" : formatDate(new Date(currDate))}
                  </Text>
                  <View style={{ flex: 1, height: 1, backgroundColor: border }} />
                </View>
              )}
              <Pressable
                onPress={() => router.push(`/journal/${entry.id}`)}
                style={({ pressed }) => ({
                  marginLeft: 16,
                  borderLeftWidth: 2,
                  borderLeftColor: border,
                  paddingLeft: 14,
                  paddingVertical: 8,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>{entry.title}</Text>
                {entry.content && (
                  <Text numberOfLines={2} style={{ fontSize: 12, color: muted, marginTop: 2, lineHeight: 16 }}>
                    {stripMarkdown(entry.content)}
                  </Text>
                )}
                <Text style={{ fontSize: 11, color: muted, marginTop: 4 }}>{timeAgo(entry.createdAt)}</Text>
              </Pressable>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}