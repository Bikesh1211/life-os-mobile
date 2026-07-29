import {
  CalendarDays,
  ChartColumn,
  Flame,
  LibraryBig,
  Pin,
  Smile,
  Tag,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { ACCENT, MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES } from "../constants";
import type { JournalStats } from "../types";
import { StatCard } from "./StatCard";

type Props = {
  stats: JournalStats;
  onCreatePress: () => void;
};

export function InsightsPanel({ stats, onCreatePress }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const trackBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const { contentBottom } = useChromeInsets();

  if (stats.totalEntries === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32,
          gap: 12,
        }}
      >
        <ChartColumn size={44} color={muted} style={{ opacity: 0.4 }} />
        <Text
          style={{
            fontSize: 15,
            fontWeight: "600",
            color: fg,
            textAlign: "center",
          }}
        >
          No data to analyse yet
        </Text>
        <Text style={{ fontSize: 13, color: muted, textAlign: "center" }}>
          Write your first entry and the numbers will follow.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New entry"
          onPress={onCreatePress}
          style={{
            paddingHorizontal: 18,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: ACCENT,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            New Entry
          </Text>
        </Pressable>
      </View>
    );
  }

  const maxMoodCount = Math.max(
    1,
    ...stats.moodDistribution.map((m) => m.count),
  );

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 24,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        <StatCard
          icon={<ChartColumn size={15} color={ACCENT} />}
          label="Total entries"
          value={stats.totalEntries}
          tint={ACCENT}
        />
        <StatCard
          icon={<Flame size={15} color="#f97316" />}
          label="Current streak"
          value={`${stats.streak}d`}
          tint="#f97316"
        />
        <StatCard
          icon={<CalendarDays size={15} color="#06b6d4" />}
          label="This month"
          value={stats.thisMonth}
          tint="#06b6d4"
        />
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <StatCard
          icon={<Pin size={15} color="#eab308" />}
          label="Pinned"
          value={stats.pinnedCount}
          tint="#eab308"
        />
        <StatCard
          icon={<Smile size={15} color="#ec4899" />}
          label="Common mood"
          value={
            stats.topMood
              ? `${MOOD_EMOJIS[stats.topMood.mood]} ${MOOD_NAMES[stats.topMood.mood]}`
              : "None"
          }
          tint="#ec4899"
        />
        <StatCard
          icon={<Tag size={15} color="#8b5cf6" />}
          label="Common tag"
          value={
            stats.topTag ? `${stats.topTag.tag} (${stats.topTag.count})` : "None"
          }
          tint="#8b5cf6"
        />
      </View>

      <View
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          padding: 16,
        }}
      >
        <Text
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: fg,
            marginBottom: 12,
          }}
        >
          Mood Distribution
        </Text>
        {stats.moodDistribution.length === 0 ? (
          <Text
            style={{
              fontSize: 12,
              color: muted,
              textAlign: "center",
              paddingVertical: 20,
            }}
          >
            No mood data yet
          </Text>
        ) : (
          <View style={{ gap: 10 }}>
            {stats.moodDistribution.map(({ mood, count }) => {
              const color = mood ? MOOD_COLORS[mood] : muted;
              return (
                <View key={mood ?? "none"}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Text style={{ fontSize: 14 }}>
                        {mood ? MOOD_EMOJIS[mood] : "📝"}
                      </Text>
                      <Text
                        style={{ fontSize: 12, fontWeight: "600", color: fg }}
                      >
                        {mood ? MOOD_NAMES[mood] : "None"}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 12, color: muted }}>{count}</Text>
                  </View>
                  <View
                    style={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: trackBg,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${(count / maxMoodCount) * 100}%`,
                        height: "100%",
                        borderRadius: 3,
                        backgroundColor: color,
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {stats.commonTags.length > 0 ? (
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border,
            padding: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 12,
            }}
          >
            <Tag size={16} color={muted} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
              Common Tags
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {stats.commonTags.map(({ tag, count }) => (
              <View
                key={tag}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 6,
                  backgroundColor: isDark
                    ? "rgba(59,130,246,0.12)"
                    : "rgba(59,130,246,0.08)",
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: ACCENT }}>
                  #{tag} ({count})
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <LibraryBig size={16} color={muted} />
          <Text style={{ fontSize: 12, color: muted, flex: 1 }}>
            Tag your entries to see what you write about most.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
