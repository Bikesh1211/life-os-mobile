import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

type DataPoint = { date: string; total: number | string; count: number | string };

type Range = "7" | "30" | "90" | "365";

const RANGES: { value: Range; label: string }[] = [
  { value: "7", label: "7D" },
  { value: "30", label: "30D" },
  { value: "90", label: "90D" },
  { value: "365", label: "1Y" },
];

type SpendingTimelineChartProps = {
  data: DataPoint[];
  isDark: boolean;
};

export function SpendingTimelineChart({ data, isDark }: SpendingTimelineChartProps) {
  const [range, setRange] = useState<Range>("30");

  const filtered = useMemo(() => {
    const n = Number(range);
    return data.slice(-n);
  }, [data, range]);

  const chartData = useMemo(() => {
    return filtered.map((d) => {
      const dt = new Date(d.date);
      return {
        value: Number(d.total) || 0,
        label: filtered.length <= 14 ? `${dt.getDate()}/${dt.getMonth() + 1}` : "",
        dataPointText: "",
      };
    });
  }, [filtered]);

  const accent = isDark ? "#60a5fa" : "#3b82f6";

  if (chartData.length === 0) {
    return (
      <View
        style={{
          borderRadius: 12,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.06)",
          backgroundColor: isDark ? "#14141f" : "#ffffff",
          padding: 16,
          alignItems: "center",
          justifyContent: "center",
          minHeight: 220,
        }}
      >
        <Text style={{ color: isDark ? "#9ca3af" : "#6b7280" }}>
          No spending in this period
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.06)",
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        padding: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: isDark ? "#ffffff" : "#111827",
          }}
        >
          Spending Timeline
        </Text>
        <View
          style={{
            flexDirection: "row",
            borderRadius: 8,
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(0, 0, 0, 0.04)",
            padding: 2,
          }}
        >
          {RANGES.map((r) => {
            const active = r.value === range;
            return (
              <Pressable
                key={r.value}
                onPress={() => setRange(r.value)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 6,
                  backgroundColor: active ? accent : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: active
                      ? "#ffffff"
                      : isDark
                        ? "#9ca3af"
                        : "#6b7280",
                  }}
                >
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <LineChart
        data={chartData}
        height={200}
        areaChart
        curved
        thickness={2}
        color={accent}
        startFillColor={accent}
        endFillColor={accent}
        startOpacity={0.4}
        endOpacity={0.05}
        hideRules
        hideYAxisText
        xAxisColor={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}
        xAxisLength={undefined}
        yAxisColor="transparent"
        yAxisLabelWidth={0}
        spacing={Math.max(8, Math.min(40, 320 / Math.max(chartData.length, 1)))}
        initialSpacing={0}
        endSpacing={0}
        isAnimated
        animationDuration={600}
        adjustToWidth
      />
    </View>
  );
}