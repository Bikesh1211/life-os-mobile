import { Award } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

import type { BadgeItem } from "../_types";

const CATEGORIES = ["streaks", "habits", "tasks", "routines", "general"] as const;

type BadgeCollectionProps = {
  badges: BadgeItem[];
};

export function BadgeCollection({ badges }: BadgeCollectionProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const tileBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

  const unlocked = badges.filter((b) => b.unlocked).length;
  const total = badges.length;
  const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;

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
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>Badge Collection</Text>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 12,
            backgroundColor: "rgba(59,130,246,0.18)",
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#3b82f6" }}>
            {unlocked}/{total} ({pct}%)
          </Text>
        </View>
      </View>

      {total === 0 ? (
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
          <Award size={28} color={muted} style={{ opacity: 0.6 }} />
          <Text style={{ fontSize: 13, color: fg, fontWeight: "600" }}>
            No badges yet
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: muted,
              textAlign: "center",
              lineHeight: 16,
            }}
          >
            Earn streaks, complete tasks, and hit milestones to collect badges.
          </Text>
        </View>
      ) : (
        CATEGORIES.map((category) => {
          const filtered = badges.filter((b) => b.category === category);
          if (filtered.length === 0) return null;
          return (
            <View key={category} style={{ gap: 6 }}>
              <Text
                style={{
                  fontSize: 11,
                  color: muted,
                  fontWeight: "600",
                  textTransform: "capitalize",
                  letterSpacing: 0.5,
                }}
              >
                {category}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {filtered.map((b) => (
                  <BadgeTile key={b.id} badge={b} tileBg={tileBg} fg={fg} muted={muted} />
                ))}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

function BadgeTile({
  badge,
  tileBg,
  fg,
  muted,
}: {
  badge: BadgeItem;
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
        borderRadius: 10,
        padding: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        opacity: badge.unlocked ? 1 : 0.55,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(59,130,246,0.18)",
        }}
      >
        <Award size={16} color="#3b82f6" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: fg }} numberOfLines={1}>
          {badge.name}
        </Text>
        <Text style={{ fontSize: 10, color: muted }} numberOfLines={1}>
          {badge.description}
        </Text>
      </View>
    </View>
  );
}
