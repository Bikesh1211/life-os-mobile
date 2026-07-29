import { EyeOff, LibraryBig, Pin } from "lucide-react-native";
import type { ComponentType } from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { ACCENT } from "../constants";
import type { JournalFilter } from "../types";

const FILTERS: {
  id: JournalFilter;
  label: string;
  icon: ComponentType<{ size?: number; color?: string }>;
}[] = [
  { id: "all", label: "All Entries", icon: LibraryBig },
  { id: "pinned", label: "Pinned", icon: Pin },
  { id: "private", label: "Private", icon: EyeOff },
];

type Props = {
  value: JournalFilter;
  onChange: (filter: JournalFilter) => void;
  counts: Record<JournalFilter, number>;
};

export function CollectionFilterBar({ value, onChange, counts }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const idleBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
  const activeBg = isDark ? "rgba(59,130,246,0.18)" : "#dbeafe";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: 6, alignItems: "center" }}
    >
      {FILTERS.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        const color = active ? ACCENT : muted;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${label}, ${counts[id]} entries`}
            onPress={() => onChange(id)}
            style={{
              height: 32,
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 12,
              borderRadius: 999,
              backgroundColor: active ? activeBg : idleBg,
              borderWidth: 1,
              borderColor: active ? ACCENT : "transparent",
            }}
          >
            <Icon size={12} color={color} />
            <Text style={{ fontSize: 12, fontWeight: active ? "700" : "600", color }}>
              {label}
            </Text>
            <View
              style={{
                minWidth: 18,
                paddingHorizontal: 4,
                paddingVertical: 1,
                borderRadius: 999,
                backgroundColor: isDark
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
                {counts[id]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
