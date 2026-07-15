import { useRouter } from "expo-router";
import { BarChart3, Flame, LibraryBig, Tag } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";
import { MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES } from "../constants";
import type { JournalEntry } from "../types";

type Props = {
  entries: JournalEntry[];
  streak: number;
  totalEntries: number;
  moodDistribution: { mood: string | null; count: number }[];
  commonTags: { tag: string; count: number }[];
  isLoading: boolean;
};

export function InsightsPanel({
  entries,
  streak,
  totalEntries,
  moodDistribution,
  commonTags,
  isLoading,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const { contentBottom } = useChromeInsets();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="small" color="#3b82f6" />
      </View>
    );
  }

  const maxMoodCount = Math.max(1, ...moodDistribution.map((m) => m.count));

  const todayEntries = entries.filter((e) => {
    const d = new Date(e.createdAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 24,
        gap: 16,
      }}
    >
      <View style={{ flexDirection: "row", gap: 12 }}>
        <StatCard
          icon={<Flame size={20} color="#f97316" />}
          value={String(streak)}
          label="Day streak"
          muted={muted}
          fg={fg}
          cardBg={cardBg}
          border={border}
          isDark={isDark}
        />
        <StatCard
          icon={<LibraryBig size={20} color="#3b82f6" />}
          value={String(totalEntries)}
          label="Total entries"
          muted={muted}
          fg={fg}
          cardBg={cardBg}
          border={border}
          isDark={isDark}
        />
        <StatCard
          icon={<BarChart3 size={20} color="#a855f7" />}
          value={String(todayEntries.length)}
          label="Today"
          muted={muted}
          fg={fg}
          cardBg={cardBg}
          border={border}
          isDark={isDark}
        />
      </View>

      <View style={{
        backgroundColor: cardBg, borderRadius: 12, borderWidth: 1, borderColor: border, padding: 16,
      }}>
        <Text style={{ fontSize: 14, fontWeight: "700", color: fg, marginBottom: 12 }}>
          Mood Distribution
        </Text>
        {moodDistribution.length === 0 ? (
          <Text style={{ fontSize: 12, color: muted, textAlign: "center", paddingVertical: 20 }}>
            No mood data yet
          </Text>
        ) : (
          <View style={{ gap: 8 }}>
            {moodDistribution.map((m) => {
              const mood = m.mood as keyof typeof MOOD_COLORS | null;
              const color = mood ? MOOD_COLORS[mood] : "#9ca3af";
              const emoji = mood ? MOOD_EMOJIS[mood] : "📝";
              const name = mood ? MOOD_NAMES[mood] : "None";
              const pct = (m.count / maxMoodCount) * 100;
              return (
                <View key={m.mood ?? "none"}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={{ fontSize: 14 }}>{emoji}</Text>
                      <Text style={{ fontSize: 12, fontWeight: "600", color: fg }}>{name}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: muted }}>{m.count}</Text>
                  </View>
                  <View style={{
                    height: 6, borderRadius: 3, backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
                    overflow: "hidden",
                  }}>
                    <View style={{
                      width: `${pct}%`, height: "100%", borderRadius: 3, backgroundColor: color,
                    }} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {commonTags.length > 0 && (
        <View style={{
          backgroundColor: cardBg, borderRadius: 12, borderWidth: 1, borderColor: border, padding: 16,
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}>
            <Tag size={16} color={muted} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>Common Tags</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {commonTags.map((t) => (
              <View key={t.tag} style={{
                paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
                backgroundColor: isDark ? "rgba(59,130,246,0.12)" : "rgba(59,130,246,0.08)",
              }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: "#3b82f6" }}>
                  #{t.tag} ({t.count})
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function StatCard({
  icon,
  value,
  label,
  muted,
  fg,
  cardBg,
  border,
  isDark,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  muted: string;
  fg: string;
  cardBg: string;
  border: string;
  isDark: boolean;
}) {
  return (
    <View style={{
      flex: 1, backgroundColor: cardBg, borderRadius: 12, borderWidth: 1, borderColor: border,
      padding: 14, alignItems: "center", gap: 4,
    }}>
      {icon}
      <Text style={{ fontSize: 20, fontWeight: "800", color: fg }}>{value}</Text>
      <Text style={{ fontSize: 11, color: muted, textAlign: "center" }}>{label}</Text>
    </View>
  );
}