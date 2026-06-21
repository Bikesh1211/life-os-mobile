import {
  Banknote,
  Building2,
  Coins,
  CreditCard,
  Landmark,
  Smartphone,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NAVBAR_HEIGHT } from "@/constants/chrome";

export type FinanceTab = {
  value: string;
  label: string;
};

type TabStripProps = {
  tabs: FinanceTab[];
  active: string;
  onChange: (value: string) => void;
};

const STRIP_INNER_HEIGHT = 48;

export const TAB_STRIP_TOTAL_HEIGHT = STRIP_INNER_HEIGHT;

export function TabStrip({ tabs, active, onChange }: TabStripProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const activeText = isDark ? "#60a5fa" : "#3b82f6";
  const inactiveText = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  return (
    <View
      style={{
        position: "absolute",
        top: insets.top + NAVBAR_HEIGHT,
        left: 0,
        right: 0,
        zIndex: 40,
        backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        borderBottomWidth: 1,
        borderBottomColor: border,
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12, gap: 4 }}
        style={{ height: STRIP_INNER_HEIGHT }}
      >
        {tabs.map((tab) => {
          const isActive = tab.value === active;
          return (
            <Pressable
              key={tab.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => onChange(tab.value)}
              style={{
                paddingVertical: 12,
                paddingHorizontal: 14,
                borderBottomWidth: 2,
                borderBottomColor: isActive ? activeText : "transparent",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: isActive ? "700" : "500",
                  color: isActive ? activeText : inactiveText,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function accountTypeIcon(type: string): LucideIcon {
  switch (type) {
    case "checking":
      return Landmark;
    case "savings":
      return Building2;
    case "credit":
      return CreditCard;
    case "cash":
      return Banknote;
    case "wallet":
      return Smartphone;
    case "investment":
      return TrendingUp;
    default:
      return Wallet;
  }
}

export const ACCOUNT_TONE: Record<
  string,
  { bg: { light: string; dark: string }; accent: { light: string; dark: string } }
> = {
  checking: {
    bg: { light: "rgba(59, 130, 246, 0.10)", dark: "rgba(59, 130, 246, 0.15)" },
    accent: { light: "#3b82f6", dark: "#60a5fa" },
  },
  savings: {
    bg: { light: "rgba(16, 185, 129, 0.10)", dark: "rgba(16, 185, 129, 0.15)" },
    accent: { light: "#10b981", dark: "#34d399" },
  },
  credit: {
    bg: { light: "rgba(239, 68, 68, 0.10)", dark: "rgba(239, 68, 68, 0.15)" },
    accent: { light: "#ef4444", dark: "#f87171" },
  },
  cash: {
    bg: { light: "rgba(20, 184, 166, 0.10)", dark: "rgba(20, 184, 166, 0.15)" },
    accent: { light: "#14b8a6", dark: "#2dd4bf" },
  },
  wallet: {
    bg: { light: "rgba(139, 92, 246, 0.10)", dark: "rgba(139, 92, 246, 0.15)" },
    accent: { light: "#8b5cf6", dark: "#a78bfa" },
  },
  investment: {
    bg: { light: "rgba(234, 179, 8, 0.10)", dark: "rgba(234, 179, 8, 0.15)" },
    accent: { light: "#ca8a04", dark: "#facc15" },
  },
};

export function accountTone(type: string) {
  return (
    ACCOUNT_TONE[type] ?? {
      bg: { light: "rgba(107, 114, 128, 0.10)", dark: "rgba(107, 114, 128, 0.15)" },
      accent: { light: "#6b7280", dark: "#9ca3af" },
    }
  );
}

export const CATEGORY_TONE: Record<string, string> = {
  "Food & Dining": "#FF6B6B",
  Transportation: "#4ECDC4",
  Shopping: "#FFD93D",
  Entertainment: "#A78BFA",
  Health: "#F472B6",
  Education: "#60A5FA",
  Bills: "#F97316",
  Travel: "#34D399",
  Housing: "#FB923C",
  Investments: "#818CF8",
  Gifts: "#E879F9",
  Other: "#9CA3AF",
};

export function categoryColor(name: string | null): string {
  if (!name) return "#9CA3AF";
  return CATEGORY_TONE[name] ?? "#9CA3AF";
}

export { Coins };