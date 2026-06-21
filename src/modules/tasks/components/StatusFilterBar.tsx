import {
  CheckCircle2,
  Circle,
  Clock,
  ListFilter,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { useEffect } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { STATUS_COLORS, STATUS_NAMES } from "../constants";

export type StatusFilter = "all" | "todo" | "in_progress" | "done";

const ORDER: StatusFilter[] = ["all", "todo", "in_progress", "done"];

type StatusFilterBarProps = {
  value: StatusFilter;
  onChange: (filter: StatusFilter) => void;
  counts?: Partial<Record<StatusFilter, number>>;
};

const FILTER_ICONS: Record<StatusFilter, LucideIcon> = {
  all: ListFilter,
  todo: Circle,
  in_progress: Clock,
  done: CheckCircle2,
};

const FILTER_ACCENT_FALLBACK = "#3b82f6";
const CHIP_HEIGHT = 32;

function SpinningIcon({
  Icon,
  color,
  size = 16,
  strokeWidth = 2,
}: {
  Icon: LucideIcon;
  color: string;
  size?: number;
  strokeWidth?: number;
}) {
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.linear }),
      -1,
      false,
    );
  }, [spin]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Icon size={size} strokeWidth={strokeWidth} color={color} />
    </Animated.View>
  );
}

export function StatusFilterBar({
  value,
  onChange,
  counts,
}: StatusFilterBarProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        gap: 6,
        paddingVertical: 0,
        alignItems: "center",
      }}
    >
      {ORDER.map((s) => {
        const active = s === value;
        const isAll = s === "all";
        const accent = isAll ? FILTER_ACCENT_FALLBACK : STATUS_COLORS[s];
        const label = isAll ? "All" : STATUS_NAMES[s];
        const Icon = FILTER_ICONS[s];
        const count = counts?.[s];
        return (
          <Pressable
            key={s}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter ${label}${count != null ? ` (${count})` : ""}`}
            onPress={() => onChange(s)}
            style={{
              height: CHIP_HEIGHT,
              paddingHorizontal: 12,
              borderRadius: 999,
              backgroundColor: active
                ? isDark
                  ? `${accent}33`
                  : `${accent}22`
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1,
              borderColor: active ? accent : "transparent",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
            }}
          >
            {s === "in_progress" ? (
              <SpinningIcon
                Icon={Icon}
                color={active ? accent : isDark ? "#9ca3af" : "#6b7280"}
              />
            ) : (
              <Icon
                size={16}
                strokeWidth={2}
                color={active ? accent : isDark ? "#9ca3af" : "#6b7280"}
              />
            )}
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 14,
                fontWeight: active ? "700" : "600",
                color: active ? accent : isDark ? "#9ca3af" : "#6b7280",
                includeFontPadding: false,
              }}
            >
              {label}
            </Text>
            {count != null ? (
              <View
                style={{
                  minWidth: 20,
                  height: 18,
                  paddingHorizontal: 6,
                  borderRadius: 999,
                  backgroundColor: active
                    ? `${accent}33`
                    : isDark
                      ? "rgba(255,255,255,0.10)"
                      : "rgba(0,0,0,0.08)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "700",
                    color: active ? accent : isDark ? "#d1d5db" : "#4b5563",
                    includeFontPadding: false,
                  }}
                >
                  {count}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
