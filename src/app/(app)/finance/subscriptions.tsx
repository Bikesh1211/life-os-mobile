import dayjs from "dayjs";
import { Repeat } from "lucide-react-native";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { EmptyState } from "@/modules/finance/components/EmptyState";
import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { formatCurrency } from "@/modules/finance/format";
import { useFinanceSubscriptions } from "@/modules/finance/queries";

function nextDate(start: string, recurrence: string): dayjs.Dayjs {
  const base = dayjs(start);
  switch (recurrence) {
    case "daily":
      return base.add(1, "day");
    case "weekly":
      return base.add(1, "week");
    case "monthly":
      return base.add(1, "month");
    case "yearly":
      return base.add(1, "year");
    default:
      return base.add(30, "day");
  }
}

export default function FinanceSubscriptions() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const query = useFinanceSubscriptions();

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";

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
      >
        <View
          style={{
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isDark
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.06)",
            backgroundColor: isDark ? "#14141f" : "#ffffff",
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
            Failed to load subscriptions
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {query.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const subs = query.data ?? [];

  const totalMonthly = subs.reduce((sum, s) => {
    const amount = Number(s.amount) || 0;
    const period = s.recurrence;
    if (period === "monthly") return sum + amount;
    if (period === "yearly") return sum + amount / 12;
    if (period === "weekly") return sum + (amount * 52) / 12;
    if (period === "daily") return sum + amount * 30;
    return sum + amount;
  }, 0);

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
          Subscriptions
        </Text>
        <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
          {subs.length} active · {formatCurrency(totalMonthly)}/mo ·{" "}
          {formatCurrency(totalMonthly * 12)}/yr
        </Text>
      </View>

      {subs.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="No subscriptions yet"
          description="Mark transactions as recurring when adding them, and they'll show up here."
        />
      ) : (
        <View style={{ gap: 12 }}>
          {subs.map((sub) => {
            const recurrence = sub.recurrence;
            const next = nextDate(sub.transactionDate, recurrence);
            const daysUntilNext = next.diff(dayjs(), "day");
            const badgeColor =
              daysUntilNext <= 3
                ? "#ef4444"
                : daysUntilNext <= 7
                  ? "#eab308"
                  : "#10b981";

            return (
              <View
                key={sub.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.06)",
                  backgroundColor: isDark ? "#14141f" : "#ffffff",
                  gap: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.04)",
                    }}
                  >
                    <Repeat size={20} color={accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "600",
                        color: textPrimary,
                      }}
                      numberOfLines={1}
                    >
                      {sub.merchant ?? "Unknown"}
                    </Text>
                    <Text style={{ fontSize: 12, color: textMuted }} numberOfLines={1}>
                      {sub.description ?? recurrence}
                    </Text>
                  </View>
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 999,
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(0,0,0,0.04)",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: badgeColor,
                      }}
                    >
                      {daysUntilNext <= 0
                        ? "Due today"
                        : `${daysUntilNext}d`}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "700",
                        color: textPrimary,
                      }}
                    >
                      {formatCurrency(Number(sub.amount))}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: textMuted,
                        textTransform: "capitalize",
                      }}
                    >
                      {recurrence}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11, color: textMuted }}>
                    Next: {next.format("MMM D, YYYY")}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}