import { type LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";

type Tone = "red" | "green" | "blue" | "violet";

const TONE: Record<Tone, { bg: { light: string; dark: string }; icon: { light: string; dark: string }; accent: { light: string; dark: string } }> = {
  red: {
    bg: { light: "rgba(239, 68, 68, 0.08)", dark: "rgba(239, 68, 68, 0.12)" },
    icon: { light: "rgba(239, 68, 68, 0.15)", dark: "rgba(239, 68, 68, 0.20)" },
    accent: { light: "#dc2626", dark: "#f87171" },
  },
  green: {
    bg: { light: "rgba(16, 185, 129, 0.08)", dark: "rgba(16, 185, 129, 0.12)" },
    icon: { light: "rgba(16, 185, 129, 0.15)", dark: "rgba(16, 185, 129, 0.20)" },
    accent: { light: "#059669", dark: "#34d399" },
  },
  blue: {
    bg: { light: "rgba(59, 130, 246, 0.08)", dark: "rgba(59, 130, 246, 0.12)" },
    icon: { light: "rgba(59, 130, 246, 0.15)", dark: "rgba(59, 130, 246, 0.20)" },
    accent: { light: "#2563eb", dark: "#60a5fa" },
  },
  violet: {
    bg: { light: "rgba(139, 92, 246, 0.08)", dark: "rgba(139, 92, 246, 0.12)" },
    icon: { light: "rgba(139, 92, 246, 0.15)", dark: "rgba(139, 92, 246, 0.20)" },
    accent: { light: "#7c3aed", dark: "#a78bfa" },
  },
};

type FinanceMetricCardProps = {
  label: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: Tone;
  trend?: { value: string; positive: boolean };
  isDark: boolean;
};

export function FinanceMetricCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "blue",
  trend,
  isDark,
}: FinanceMetricCardProps) {
  const t = TONE[tone];

  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.06)",
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        padding: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "600",
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: isDark ? "#9ca3af" : "#6b7280",
            }}
          >
            {label}
          </Text>
          <Text
            style={{
              fontSize: 24,
              fontWeight: "700",
              color: isDark ? "#ffffff" : "#111827",
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {value}
          </Text>
        </View>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isDark ? t.icon.dark : t.icon.light,
          }}
        >
          <Icon size={22} strokeWidth={2} color={isDark ? t.accent.dark : t.accent.light} />
        </View>
      </View>
      {subtitle ? (
        <Text style={{ fontSize: 12, color: isDark ? "#9ca3af" : "#6b7280" }}>
          {subtitle}
        </Text>
      ) : null}
      {trend ? (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: trend.positive
              ? isDark
                ? "#34d399"
                : "#059669"
              : isDark
                ? "#f87171"
                : "#dc2626",
          }}
        >
          {trend.positive ? "↑" : "↓"} {trend.value}
        </Text>
      ) : null}
    </View>
  );
}