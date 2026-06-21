import { Pressable, ScrollView, Text, useColorScheme } from "react-native";

import { CATEGORY_COLORS, CATEGORY_NAMES } from "../constants";
import type { NoteCategory } from "../types";

const ALL_LABEL = "All";

const ORDER: (NoteCategory | "all")[] = [
  "all",
  "personal",
  "work",
  "study",
  "ideas",
  "journal",
];

type CategoryFilterBarProps = {
  value: NoteCategory | "all";
  onChange: (category: NoteCategory | "all") => void;
};

export function CategoryFilterBar({ value, onChange }: CategoryFilterBarProps) {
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
        alignItems: "center",
      }}
    >
      {ORDER.map((cat) => {
        const active = cat === value;
        const accent = cat === "all" ? "#3b82f6" : CATEGORY_COLORS[cat];
        const label = cat === "all" ? ALL_LABEL : CATEGORY_NAMES[cat];
        return (
          <Pressable
            key={cat}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter ${label}`}
            onPress={() => onChange(cat)}
            style={{
              height: 32,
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
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 14,
                fontWeight: "600",
                color: active ? accent : isDark ? "#9ca3af" : "#6b7280",
                includeFontPadding: false,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
