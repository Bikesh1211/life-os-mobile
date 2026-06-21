import { Pressable, Text, useColorScheme, View } from "react-native";

import { IMPORTANCE_NAMES } from "../constants";
import type { TimelineImportance } from "../types";

const ORDER: TimelineImportance[] = ["critical", "high", "medium", "low"];

type ImportanceSegmentedProps = {
  value: TimelineImportance;
  onChange: (importance: TimelineImportance) => void;
};

export function ImportanceSegmented({
  value,
  onChange,
}: ImportanceSegmentedProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const trackBg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const activeBg = isDark ? "#1f2937" : "#ffffff";
  const idleText = isDark ? "#9ca3af" : "#6b7280";
  const activeText = isDark ? "#ffffff" : "#111827";

  return (
    <View
      style={{
        flexDirection: "row",
        borderRadius: 10,
        padding: 3,
        backgroundColor: trackBg,
      }}
    >
      {ORDER.map((imp) => {
        const active = imp === value;
        return (
          <Pressable
            key={imp}
            accessibilityRole="button"
            accessibilityLabel={IMPORTANCE_NAMES[imp]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(imp)}
            style={{
              flex: 1,
              paddingVertical: 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              backgroundColor: active ? activeBg : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: active ? "700" : "500",
                color: active ? activeText : idleText,
              }}
            >
              {IMPORTANCE_NAMES[imp]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
