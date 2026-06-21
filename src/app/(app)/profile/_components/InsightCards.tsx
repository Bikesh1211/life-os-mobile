import {
  AlertCircle,
  Info,
  Lightbulb,
  TrendingUp,
} from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

const ICON_MAP = {
  positive: TrendingUp,
  negative: AlertCircle,
  info: Info,
};

const COLOR_MAP = {
  positive: "#14b8a6",
  negative: "#ef4444",
  info: "#3b82f6",
};

export function InsightCards() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const tileBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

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
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Lightbulb size={16} color="#f59e0b" />
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>Insights</Text>
      </View>

      <View
        style={{
          alignItems: "center",
          paddingVertical: 28,
          paddingHorizontal: 16,
          borderRadius: 12,
          backgroundColor: tileBg,
          gap: 6,
        }}
      >
        <Lightbulb size={26} color={muted} style={{ opacity: 0.6 }} />
        <Text style={{ fontSize: 13, color: fg, fontWeight: "600" }}>
          Insights arrive once you start tracking
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: muted,
            textAlign: "center",
            lineHeight: 16,
          }}
        >
          Patterns, streaks, and recommendations generated from your habit,
          task, and routine data will surface here.
        </Text>
      </View>
    </View>
  );
}

export const _ICON_MAP = ICON_MAP;
export const _COLOR_MAP = COLOR_MAP;
