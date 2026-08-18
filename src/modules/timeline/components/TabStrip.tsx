import { Pressable, ScrollView, Text, View } from "react-native";

import type { TimelineTab as Tab, TimelineTabId } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

const ACTIVE_LIGHT = "#3b82f6";
const ACTIVE_DARK = "#60a5fa";
const INACTIVE_LIGHT = "#6b7280";
const INACTIVE_DARK = "#9ca3af";
const UNDERLINE_LIGHT = "#e5e7eb";
const UNDERLINE_DARK = "rgba(255,255,255,0.08)";

type TabStripProps = {
  tabs: readonly Tab[];
  activeTab: TimelineTabId;
  onChange: (id: TimelineTabId) => void;
};

export function TabStrip({ tabs, activeTab, onChange }: TabStripProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const activeColor = isDark ? ACTIVE_DARK : ACTIVE_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const underlineColor = isDark ? UNDERLINE_DARK : UNDERLINE_LIGHT;

  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: underlineColor,
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 12,
          gap: 4,
        }}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => onChange(tab.id)}
              style={{
                paddingVertical: 12,
                paddingHorizontal: 14,
                borderBottomWidth: 2,
                borderBottomColor: active ? activeColor : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: active ? "700" : "500",
                  color: active ? activeColor : inactiveColor,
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
