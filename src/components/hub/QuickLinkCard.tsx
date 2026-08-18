import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useColorScheme } from "@/core/theme/runtime";

type Tone = "blue" | "cyan" | "grape" | "orange" | "teal" | "green";

const TONE: Record<Tone, { lightBg: string; darkBg: string; lightText: string; darkText: string }> = {
  blue: {
    lightBg: "#dbeafe",
    darkBg: "rgba(59, 130, 246, 0.15)",
    lightText: "#2563eb",
    darkText: "#60a5fa",
  },
  cyan: {
    lightBg: "#cffafe",
    darkBg: "rgba(6, 182, 212, 0.15)",
    lightText: "#0891b2",
    darkText: "#22d3ee",
  },
  grape: {
    lightBg: "#f3e8ff",
    darkBg: "rgba(168, 85, 247, 0.15)",
    lightText: "#9333ea",
    darkText: "#c084fc",
  },
  orange: {
    lightBg: "#ffedd5",
    darkBg: "rgba(249, 115, 22, 0.15)",
    lightText: "#ea580c",
    darkText: "#fb923c",
  },
  teal: {
    lightBg: "#ccfbf1",
    darkBg: "rgba(20, 184, 166, 0.15)",
    lightText: "#0d9488",
    darkText: "#2dd4bf",
  },
  green: {
    lightBg: "#d1fae5",
    darkBg: "rgba(16, 185, 129, 0.15)",
    lightText: "#059669",
    darkText: "#34d399",
  },
};

const CARD_BG_LIGHT = "#ffffff";
const CARD_BG_DARK = "#14141f";
const CARD_BORDER_LIGHT = "#e5e7eb";
const CARD_BORDER_DARK = "rgba(255, 255, 255, 0.05)";
const TEXT_PRIMARY_LIGHT = "#111827";
const TEXT_PRIMARY_DARK = "#ffffff";

type QuickLinkCardProps = {
  label: string;
  route: string;
  icon: LucideIcon;
  tone?: Tone;
};

export function QuickLinkCard({
  label,
  route,
  icon: Icon,
  tone = "blue",
}: QuickLinkCardProps) {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const t = TONE[tone];

  return (
    <Pressable
      onPress={() => router.navigate(route as never)}
      style={{
        flex: 1,
        minWidth: "45%",
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? CARD_BORDER_DARK : CARD_BORDER_LIGHT,
        backgroundColor: isDark ? CARD_BG_DARK : CARD_BG_LIGHT,
        padding: 12,
      }}
    >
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
          size={18}
          strokeWidth={2}
          color={isDark ? t.darkText : t.lightText}
        />
      </View>
      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          fontSize: 14,
          fontWeight: "500",
          color: isDark ? TEXT_PRIMARY_DARK : TEXT_PRIMARY_LIGHT,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}