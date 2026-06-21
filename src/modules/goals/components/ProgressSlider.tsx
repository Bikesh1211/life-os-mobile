import { Text, useColorScheme, View } from "react-native";

type ProgressSliderProps = {
  value: number;
  onChange: (value: number) => void;
};

const STEPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export function ProgressSlider({ value, onChange }: ProgressSliderProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const trackBg = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";
  const active = "#3b82f6";
  const labelColor = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View style={{ gap: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 12, color: muted, fontWeight: "600" }}>
          Progress
        </Text>
        <Text
          numberOfLines={1}
          style={{ fontSize: 13, fontWeight: "700", color: labelColor }}
        >
          {value}%
        </Text>
      </View>
      <View
        style={{
          height: 8,
          borderRadius: 4,
          overflow: "hidden",
          backgroundColor: trackBg,
          flexDirection: "row",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${value}%`,
            backgroundColor: active,
            borderRadius: 4,
          }}
        />
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        {STEPS.map((step) => {
          const active = step <= value;
          return (
            <View
              key={step}
              style={{
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 6,
                backgroundColor: active
                  ? isDark
                    ? "rgba(59,130,246,0.25)"
                    : "rgba(59,130,246,0.18)"
                  : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  lineHeight: 12,
                  fontWeight: active ? "700" : "500",
                  color: active
                    ? isDark
                      ? "#60a5fa"
                      : "#2563eb"
                    : muted,
                  includeFontPadding: false,
                }}
              >
                {step}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
