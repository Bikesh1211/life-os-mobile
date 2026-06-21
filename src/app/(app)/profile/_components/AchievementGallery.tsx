import { Award, Star } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

import type { AchievementItem } from "../_types";

type AchievementGalleryProps = {
  achievements: AchievementItem[];
};

export function AchievementGallery({ achievements }: AchievementGalleryProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const tileBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

  const unlocked = achievements.filter((a) => a.unlocked).length;
  const total = achievements.length;
  const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;

  const preview = achievements.slice(0, 6);

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: border,
        padding: 16,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>Achievements</Text>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 12,
            backgroundColor: "rgba(245,158,11,0.18)",
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#f59e0b" }}>
            {unlocked}/{total} ({pct}%)
          </Text>
        </View>
      </View>

      {preview.length === 0 ? (
        <View
          style={{
            alignItems: "center",
            paddingVertical: 32,
            paddingHorizontal: 16,
            borderRadius: 12,
            backgroundColor: tileBg,
            gap: 6,
          }}
        >
          <Star size={28} color={muted} style={{ opacity: 0.6 }} />
          <Text style={{ fontSize: 13, color: fg, fontWeight: "600" }}>
            Achievements land here
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: muted,
              textAlign: "center",
              lineHeight: 16,
            }}
          >
            Complete habits, tasks, and routines to unlock achievements. The
            web&apos;s full gallery will arrive once the gamification module ships
            on mobile.
          </Text>
        </View>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {preview.map((a) => (
            <AchievementTile key={a.id} achievement={a} tileBg={tileBg} fg={fg} muted={muted} />
          ))}
        </View>
      )}
    </View>
  );
}

function AchievementTile({
  achievement,
  tileBg,
  fg,
  muted,
}: {
  achievement: AchievementItem;
  tileBg: string;
  fg: string;
  muted: string;
}) {
  return (
    <View
      style={{
        flexBasis: "48%",
        flexGrow: 1,
        backgroundColor: tileBg,
        borderRadius: 12,
        padding: 12,
        gap: 6,
        opacity: achievement.unlocked ? 1 : 0.55,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(245,158,11,0.18)",
        }}
      >
        <Award size={20} color="#f59e0b" />
      </View>
      <Text style={{ fontSize: 13, fontWeight: "700", color: fg }} numberOfLines={1}>
        {achievement.name}
      </Text>
      <Text style={{ fontSize: 11, color: muted }} numberOfLines={2}>
        {achievement.description}
      </Text>
      <Text style={{ fontSize: 10, color: "#f59e0b", fontWeight: "700" }}>
        +{achievement.xpReward} XP
      </Text>
    </View>
  );
}
