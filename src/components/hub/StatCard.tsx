import { Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useColorScheme } from "@/core/theme/runtime";

type Tone = "blue" | "green" | "violet" | "orange";

const TONE: Record<
  Tone,
  { lightBg: string; darkBg: string; lightText: string; darkText: string }
> = {
  blue: {
    lightBg: "#dbeafe",
    darkBg: "rgba(59, 130, 246, 0.15)",
    lightText: "#2563eb",
    darkText: "#60a5fa",
  },
  green: {
    lightBg: "#d1fae5",
    darkBg: "rgba(16, 185, 129, 0.15)",
    lightText: "#059669",
    darkText: "#34d399",
  },
  violet: {
    lightBg: "#ede9fe",
    darkBg: "rgba(139, 92, 246, 0.15)",
    lightText: "#7c3aed",
    darkText: "#a78bfa",
  },
  orange: {
    lightBg: "#ffedd5",
    darkBg: "rgba(249, 115, 22, 0.15)",
    lightText: "#ea580c",
    darkText: "#fb923c",
  },
};

const CARD_BG_LIGHT = "#ffffff";
const CARD_BG_DARK = "#14141f";
const CARD_BORDER_LIGHT = "#e5e7eb";
const CARD_BORDER_DARK = "rgba(255, 255, 255, 0.05)";
const TEXT_PRIMARY_LIGHT = "#111827";
const TEXT_PRIMARY_DARK = "#ffffff";
const TEXT_MUTED_LIGHT = "#6b7280";
const TEXT_MUTED_DARK = "#9ca3af";
const SKELETON_LIGHT = "#e5e7eb";
const SKELETON_DARK = "rgba(255, 255, 255, 0.05)";

type StatCardProps = {
  label: string;
  value: string | number;
  breakdown?: string;
  icon: LucideIcon;
  tone?: Tone;
};

export function StatCard({
  label,
  value,
  breakdown,
  icon: Icon,
  tone = "blue",
}: StatCardProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const t = TONE[tone];

  return (
    <View
      style={{
        flex: 1,
        minWidth: 150,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? CARD_BORDER_DARK : CARD_BORDER_LIGHT,
        backgroundColor: isDark ? CARD_BG_DARK : CARD_BG_LIGHT,
        padding: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isDark ? t.darkBg : t.lightBg,
          }}
        >
          <Icon
            size={20}
            strokeWidth={2}
            color={isDark ? t.darkText : t.lightText}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 12,
              color: isDark ? TEXT_MUTED_DARK : TEXT_MUTED_LIGHT,
            }}
          >
            {label}
          </Text>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: isDark ? TEXT_PRIMARY_DARK : TEXT_PRIMARY_LIGHT,
            }}
          >
            {value}
          </Text>
        </View>
      </View>
      {breakdown ? (
        <Text
          style={{
            marginTop: 12,
            fontSize: 12,
            color: isDark ? TEXT_MUTED_DARK : TEXT_MUTED_LIGHT,
          }}
        >
          {breakdown}
        </Text>
      ) : null}
    </View>
  );
}

export function StatCardSkeleton({ tone = "blue" }: { tone?: Tone }) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const t = TONE[tone];
  const skeletonColor = isDark ? SKELETON_DARK : SKELETON_LIGHT;

  return (
    <View
      style={{
        flex: 1,
        minWidth: 150,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? CARD_BORDER_DARK : CARD_BORDER_LIGHT,
        backgroundColor: isDark ? CARD_BG_DARK : CARD_BG_LIGHT,
        padding: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            backgroundColor: isDark ? t.darkBg : t.lightBg,
          }}
        />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ height: 12, width: 64, borderRadius: 4, backgroundColor: skeletonColor }} />
          <View style={{ height: 20, width: 40, borderRadius: 4, backgroundColor: skeletonColor }} />
        </View>
      </View>
      <View
        style={{
          marginTop: 12,
          height: 12,
          width: 96,
          borderRadius: 4,
          backgroundColor: skeletonColor,
        }}
      />
    </View>
  );
}