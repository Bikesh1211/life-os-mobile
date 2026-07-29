import type { ComponentType } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useTheme } from "./theme";

export type TabDef<T extends string> = {
  id: T;
  label: string;
  icon?: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  count?: number;
};

type Props<T extends string> = {
  tabs: TabDef<T>[];
  value: T;
  onChange: (id: T) => void;
};

/** Horizontal chip tabs — the native form of the web's Mantine Tabs.List. */
export function TabStrip<T extends string>({ tabs, value, onChange }: Props<T>) {
  const t = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: 12,
        gap: 6,
        paddingVertical: 8,
      }}
    >
      {tabs.map(({ id, label, icon: Icon, count }) => {
        const active = value === id;
        const color = active ? t.accent : t.muted;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => onChange(id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
              backgroundColor: active
                ? t.isDark
                  ? "rgba(59,130,246,0.15)"
                  : "rgba(59,130,246,0.1)"
                : t.fieldBg,
            }}
          >
            {Icon ? (
              <Icon size={14} color={color} strokeWidth={active ? 2.5 : 1.75} />
            ) : null}
            <Text
              style={{
                fontSize: 13,
                fontWeight: active ? "700" : "500",
                color,
              }}
            >
              {label}
            </Text>
            {count !== undefined ? (
              <View
                style={{
                  minWidth: 18,
                  paddingHorizontal: 4,
                  paddingVertical: 1,
                  borderRadius: 999,
                  backgroundColor: t.isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(0,0,0,0.06)",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "700",
                    color,
                    textAlign: "center",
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
