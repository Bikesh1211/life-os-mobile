import {
  ArrowLeftRight,
  Building2,
  Coins,
  Repeat,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { useCallback, useEffect, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { NAVBAR_HEIGHT } from "@/constants/chrome";

export type FinanceTab = {
  value: string;
  label: string;
  icon: LucideIcon;
  color?: string;
};

type TabStripProps = {
  tabs: FinanceTab[];
  active: string;
  onChange: (value: string) => void;
};

const STRIP_INNER_VERTICAL_PADDING = 8;
const PILL_HEIGHT = 44;
const PILL_HORIZONTAL_PADDING = 12;
const TAB_VERTICAL_PADDING = 8;
const TAB_HORIZONTAL_PADDING = 14;

export const TAB_STRIP_TOTAL_HEIGHT =
  PILL_HEIGHT + STRIP_INNER_VERTICAL_PADDING * 2;

const SPRING_CONFIG = { stiffness: 280, damping: 28, mass: 0.7 };

export function TabStrip({ tabs, active, onChange }: TabStripProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const accent = isDark ? "#60a5fa" : "#3b82f6";
  const pillBg = isDark ? "rgba(96,165,250,0.18)" : "rgba(59,130,246,0.14)";
  const inactiveText = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const [positions, setPositions] = useState<
    Record<string, { x: number; width: number }>
  >({});

  const scrollX = useSharedValue(0);
  const pillX = useSharedValue(0);
  const pillWidth = useSharedValue(0);
  const activeIndex = useSharedValue(
    tabs.findIndex((t) => t.value === active),
  );

  const updateActiveIndex = useCallback(
    (newActive: string) => {
      const newIdx = tabs.findIndex((t) => t.value === newActive);
      // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value, set on user-driven active change
      activeIndex.value = withTiming(newIdx, { duration: 200 });
    },
    [tabs, activeIndex],
  );

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value, mutated from JS thread scroll handler
      scrollX.value = event.nativeEvent.contentOffset.x;
    },
    [scrollX],
  );

  const pillStyle = useAnimatedStyle(() => {
    const activeValue = tabs[Math.round(activeIndex.value)]?.value ?? active;
    const pos = positions[activeValue];
    if (!pos) return { opacity: 0 };
    const targetX = pos.x - scrollX.value;
    pillX.value = withSpring(targetX, SPRING_CONFIG);
    pillWidth.value = withSpring(pos.width, SPRING_CONFIG);
    return {
      transform: [{ translateX: pillX.value }],
      width: pillWidth.value,
    };
  });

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
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingVertical: STRIP_INNER_VERTICAL_PADDING,
          gap: 4,
          flexDirection: "row",
          alignItems: "stretch",
        }}
        style={{ height: TAB_STRIP_TOTAL_HEIGHT }}
      >
        {tabs.map((tab) => {
          const isActive = tab.value === active;
          const Icon = tab.icon;
          const tabColor = tab.color ?? accent;
          return (
            <Pressable
              key={tab.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => {
                updateActiveIndex(tab.value);
                onChange(tab.value);
              }}
              onLayout={(e: LayoutChangeEvent) => {
                const { x, width } = e.nativeEvent.layout;
                setPositions((prev) => {
                  if (prev[tab.value]?.x === x && prev[tab.value]?.width === width) {
                    return prev;
                  }
                  return { ...prev, [tab.value]: { x, width } };
                });
              }}
              style={{
                paddingVertical: TAB_VERTICAL_PADDING,
                paddingHorizontal: TAB_HORIZONTAL_PADDING,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                borderRadius: 999,
                minHeight: PILL_HEIGHT,
                zIndex: 2,
              }}
            >
              <Animated.View
                style={[
                  pillStyle,
                  {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    height: PILL_HEIGHT,
                    borderRadius: 999,
                    backgroundColor: isActive ? pillBg : "transparent",
                    zIndex: -1,
                  },
                ]}
                pointerEvents="none"
              />
              <TabIcon
                iconNode={Icon}
                active={isActive}
                activeColor={tabColor}
                inactiveColor={inactiveText}
              />
              <AnimatedLabel
                label={tab.label}
                active={isActive}
                activeColor={tabColor}
                inactiveColor={inactiveText}
              />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function TabIcon({
  iconNode,
  active,
  activeColor,
  inactiveColor,
}: {
  iconNode: LucideIcon;
  active: boolean;
  activeColor: string;
  inactiveColor: string;
}) {
  const Icon = iconNode;
  const scale = useSharedValue(active ? 1.05 : 1);
  const [color, setColor] = useState(active ? activeColor : inactiveColor);

  useEffect(() => {
    scale.value = withSpring(active ? 1.05 : 1, SPRING_CONFIG);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync color when active state flips
    setColor(active ? activeColor : inactiveColor);
  }, [active, activeColor, inactiveColor, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Icon size={16} strokeWidth={active ? 2.5 : 1.75} color={color} />
    </Animated.View>
  );
}

function AnimatedLabel({
  label,
  active,
  activeColor,
  inactiveColor,
}: {
  label: string;
  active: boolean;
  activeColor: string;
  inactiveColor: string;
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    color: withTiming(active ? activeColor : inactiveColor, { duration: 180 }),
    fontWeight: active ? ("700" as const) : ("500" as const),
  }));

  return (
    <Animated.Text
      numberOfLines={1}
      style={[
        {
          fontSize: 12,
          includeFontPadding: false,
          lineHeight: 16,
        },
        animatedStyle,
      ]}
    >
      {label}
    </Animated.Text>
  );
}

export function accountTypeIcon(type: string): LucideIcon {
  switch (type) {
    case "checking":
      return Building2;
    case "savings":
      return Building2;
    case "credit":
      return Coins;
    case "cash":
      return Coins;
    case "wallet":
      return Wallet;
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

export const FINANCE_TABS: FinanceTab[] = [
  { value: "/finance", label: "Dashboard", icon: Coins, color: "#3b82f6" },
  { value: "/finance/transactions", label: "Transactions", icon: ArrowLeftRight, color: "#10b981" },
  { value: "/finance/budgets", label: "Budgets", icon: Wallet, color: "#f97316" },
  { value: "/finance/accounts", label: "Accounts", icon: Building2, color: "#a78bfa" },
  { value: "/finance/subscriptions", label: "Subscriptions", icon: Repeat, color: "#ec4899" },
  { value: "/finance/analytics", label: "Analytics", icon: TrendingUp, color: "#06b6d4" },
];

export { Coins };
