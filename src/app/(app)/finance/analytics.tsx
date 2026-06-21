import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { LineChart, PieChart } from "react-native-gifted-charts";

import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { formatCurrency } from "@/modules/finance/format";
import { useFinanceAnalytics } from "@/modules/finance/queries";

const RANGES = [
  { value: "30", label: "30 Days" },
  { value: "90", label: "90 Days" },
  { value: "365", label: "1 Year" },
] as const;

type RangeValue = (typeof RANGES)[number]["value"];

export default function FinanceAnalytics() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [range, setRange] = useState<RangeValue>("90");
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const query = useFinanceAnalytics();

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const cardBorder = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
  const cardBg = isDark ? "#14141f" : "#ffffff";

  if (query.isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        }}
      >
        <ActivityIndicator color={accent} />
      </View>
    );
  }

  if (query.isError) {
    return (
      <ScrollView
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
        }}
        {...scroll}
      >
        <View
          style={{
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: cardBorder,
            backgroundColor: cardBg,
            gap: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: isDark ? "#f87171" : "#dc2626",
            }}
          >
            Failed to load analytics
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {query.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const data = query.data;
  if (!data) return null;

  const pieData = data.categoryBreakdown
    .map((c) => ({
      value: Number(c.total) || 0,
      color: c.categoryColor ?? "#9CA3AF",
      text: c.categoryName ?? "Uncategorized",
    }))
    .filter((d) => d.value > 0);

  const trendData = data.timeline.map((d) => ({
    value: Number(d.total) || 0,
    label: dayLabel(d.date),
    date: d.date,
  }));

  const filteredTrend =
    range === "30"
      ? trendData.slice(-30)
      : range === "90"
        ? trendData.slice(-90)
        : trendData;

  const totalSpending = Number(data.totalSpending) || 0;
  const totalIncome = Number(data.totalIncome) || 0;
  const avgDaily = data.averageDaily?.average ?? 0;
  const savingsRate =
    totalIncome > 0
      ? ((totalIncome - totalSpending) / totalIncome) * 100
      : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
      contentContainerStyle={{
        paddingTop: contentTop,
        paddingHorizontal: 16,
        paddingBottom: contentBottom,
        gap: 16,
      }}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={() => query.refetch()}
          tintColor={accent}
        />
      }
      {...scroll}
    >
      <View>
        <Text style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}>
          Analytics
        </Text>
        <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
          Deep insights into your spending
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <StatBox
          label="Total Spent"
          value={formatCurrency(totalSpending)}
          isDark={isDark}
        />
        <StatBox
          label="Total Income"
          value={formatCurrency(totalIncome)}
          isDark={isDark}
        />
        <StatBox
          label="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          accent={savingsRate >= 0 ? "#10b981" : "#ef4444"}
          isDark={isDark}
        />
        <StatBox
          label="Avg Daily"
          value={formatCurrency(Number(avgDaily) || 0)}
          isDark={isDark}
        />
      </View>

      <Card title="Spending Distribution" isDark={isDark}>
        {pieData.length === 0 ? (
          <Text style={{ color: textMuted, textAlign: "center", padding: 24 }}>
            No spending data yet
          </Text>
        ) : (
          <View style={{ alignItems: "center", paddingVertical: 8 }}>
            <PieChart
              data={pieData}
              donut
              showText={false}
              radius={90}
              innerRadius={60}
              focusOnPress
              centerLabelComponent={() => (
                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontSize: 11,
                      color: textMuted,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    Total
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
                      color: textPrimary,
                    }}
                  >
                    {formatCurrency(totalSpending)}
                  </Text>
                </View>
              )}
            />
            <View style={{ marginTop: 16, gap: 6, width: "100%" }}>
              {pieData.slice(0, 5).map((slice) => (
                <View
                  key={slice.text}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: slice.color,
                    }}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 12,
                      color: textPrimary,
                    }}
                    numberOfLines={1}
                  >
                    {slice.text}
                  </Text>
                  <Text style={{ fontSize: 12, color: textMuted }}>
                    {formatCurrency(slice.value)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Card>

      <Card title="Spending Trend" isDark={isDark}>
        <View
          style={{
            flexDirection: "row",
            alignSelf: "flex-end",
            backgroundColor: isDark
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.04)",
            borderRadius: 8,
            padding: 2,
            marginBottom: 8,
          }}
        >
          {RANGES.map((r) => (
            <Pressable
              key={r.value}
              onPress={() => setRange(r.value)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 6,
                backgroundColor:
                  r.value === range
                    ? isDark
                      ? "rgba(59, 130, 246, 0.30)"
                      : "rgba(59, 130, 246, 0.18)"
                    : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color:
                    r.value === range
                      ? isDark
                        ? "#60a5fa"
                        : "#3b82f6"
                      : textMuted,
                }}
              >
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {filteredTrend.length === 0 ? (
          <Text style={{ color: textMuted, textAlign: "center", padding: 24 }}>
            No spending data yet
          </Text>
        ) : (
          <LineChart
            data={filteredTrend}
            areaChart
            color={accent}
            startFillColor={accent}
            endFillColor={accent}
            startOpacity={0.35}
            endOpacity={0.02}
            thickness={2}
            hideRules
            hideYAxisText
            xAxisColor="transparent"
            yAxisColor="transparent"
            xAxisLabelTextStyle={{ color: textMuted, fontSize: 10 }}
            noOfSections={4}
            spacing={Math.max(8, 280 / Math.max(filteredTrend.length, 1))}
            initialSpacing={8}
            isAnimated
          />
        )}
      </Card>

      {data.paymentMethods.length > 0 ? (
        <Card title="Payment Methods" isDark={isDark}>
          <View style={{ gap: 12 }}>
            {data.paymentMethods.map((pm) => {
              const value = Number(pm.total) || 0;
              const pct =
                totalSpending > 0 ? (value / totalSpending) * 100 : 0;
              return (
                <View key={pm.paymentMethod} style={{ gap: 4 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        color: textPrimary,
                        textTransform: "capitalize",
                      }}
                    >
                      {pm.paymentMethod.replace(/_/g, " ")}
                    </Text>
                    <Text
                      style={{ fontSize: 13, fontWeight: "600", color: textPrimary }}
                    >
                      {formatCurrency(value)}
                    </Text>
                  </View>
                  <View
                    style={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.05)",
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${Math.min(pct, 100)}%`,
                        height: "100%",
                        backgroundColor: accent,
                      }}
                    />
                  </View>
                  <Text style={{ fontSize: 11, color: textMuted }}>
                    {pm.count} transactions · {pct.toFixed(1)}%
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}
    </ScrollView>
  );
}

function dayLabel(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function Card({
  title,
  children,
  isDark,
}: {
  title: string;
  children: React.ReactNode;
  isDark: boolean;
}) {
  return (
    <View
      style={{
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        gap: 12,
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: "700",
          color: isDark ? "#ffffff" : "#111827",
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function StatBox({
  label,
  value,
  accent,
  isDark,
}: {
  label: string;
  value: string;
  accent?: string;
  isDark: boolean;
}) {
  return (
    <View
      style={{
        flexBasis: "47%",
        flexGrow: 1,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        gap: 4,
      }}
    >
      <Text
        style={{
          fontSize: 11,
          color: isDark ? "#9ca3af" : "#6b7280",
          textTransform: "uppercase",
          fontWeight: "600",
          letterSpacing: 0.6,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: accent ?? (isDark ? "#ffffff" : "#111827"),
        }}
      >
        {value}
      </Text>
    </View>
  );
}