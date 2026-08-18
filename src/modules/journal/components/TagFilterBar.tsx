import { Pressable, ScrollView, Text } from "react-native";

import { ACCENT } from "../constants";
import { P, useThemePaint } from "@/core/theme/runtime";

type Props = {
  tags: { tag: string; count: number }[];
  selected: string | null;
  onSelect: (tag: string | null) => void;
};

/** The web sidebar's tag cloud, flattened into a scrolling row. */
export function TagFilterBar({ tags, selected, onSelect }: Props) {
  useThemePaint();
  const muted = P.textMuted;
  const idleBg = P.surfaceElevated;
  const activeBg = P.accentSubtle;

  if (tags.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: 6, alignItems: "center" }}
    >
      {tags.slice(0, 15).map(({ tag, count }) => {
        const active = selected === tag;
        return (
          <Pressable
            key={tag}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Tag ${tag}, ${count} entries`}
            onPress={() => onSelect(active ? null : tag)}
            style={{
              height: 28,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              borderRadius: 999,
              backgroundColor: active ? activeBg : idleBg,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: active ? "700" : "500",
                color: active ? ACCENT : muted,
              }}
            >
              {tag}
            </Text>
            <Text style={{ fontSize: 10, color: muted, opacity: 0.7 }}>{count}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
