import { Pressable, ScrollView, Text, useColorScheme } from "react-native";

import { ACCENT } from "../constants";

type Props = {
  tags: { tag: string; count: number }[];
  selected: string | null;
  onSelect: (tag: string | null) => void;
};

/** The web sidebar's tag cloud, flattened into a scrolling row. */
export function TagFilterBar({ tags, selected, onSelect }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const idleBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
  const activeBg = isDark ? "rgba(59,130,246,0.18)" : "#dbeafe";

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
